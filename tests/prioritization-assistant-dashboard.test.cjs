const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { Script, runInNewContext } = require("node:vm");

// Exercise the shipped inline scheduler without a browser or a second copy of its logic.
const html = readFileSync(
  join(__dirname, "../prioritization-assistant/assets/templates/interactive-dashboard.html"),
  "utf8"
);
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const pureScript = script.slice(0, script.indexOf("// Event delegation"));
const {
  INITIAL_PLAN,
  INITIAL_STATE,
  buildSchedule,
  capacityAlerts,
  getSpotlightTask,
  buildRevisionSummary,
  hasStructuralEdits,
  removeTaskById,
  clearRemovedPrerequisites,
  setCompleted,
  setAutoAdvanceClock,
  setManualStartTime,
  stepDurationMinutes,
  normalizePlan,
  splitTaskById,
  formatMins
} = runInNewContext(
  pureScript +
  "\n({ INITIAL_PLAN, INITIAL_STATE, buildSchedule, capacityAlerts, getSpotlightTask, buildRevisionSummary, hasStructuralEdits, removeTaskById, clearRemovedPrerequisites, setCompleted, setAutoAdvanceClock, setManualStartTime, stepDurationMinutes, normalizePlan, splitTaskById, formatMins })"
);

const draft = { id: "draft", title: "Draft", priority: "P1", duration: 60, energyFit: "high" };
const call = { id: "call", title: "Call", priority: "P2", duration: 10, energyFit: "low" };
const plan = { startTime: "09:00", endTime: "11:00", tasks: [draft, call] };

test("full inline dashboard script parses without syntax errors", () => {
  assert.doesNotThrow(() => new Script(script));
});

test("a short deadline takes precedence over a flexible P1, including the next action", () => {
  const day = { ...plan, tasks: [draft, { ...call, deadline: "09:30" }] };
  const schedule = buildSchedule(day);
  assert.equal(schedule.scheduledBlocks[0].id, "call");
  assert.ok(schedule.scheduledBlocks[0].endMin <= 570);
  assert.equal(getSpotlightTask(day, schedule).task.id, "call");
  assert.equal(schedule.remainingBuffer, 40);
});

test("energy breaks ties between flexible tasks of equal priority", () => {
  const day = { ...plan, tasks: [draft, { ...call, priority: "P1" }] };
  assert.equal(buildSchedule({ ...day, energy: "High" }).scheduledBlocks[0].id, "draft");
  assert.equal(buildSchedule({ ...day, energy: "Low" }).scheduledBlocks[0].id, "call");
});

test("fixed commitments separate work blocks without charging an invisible transition", () => {
  const commitments = [{ start: "10:00", end: "10:50" }];
  const schedule = buildSchedule({ ...plan, commitments });
  assert.equal(schedule.fixedMinutes, 50);
  assert.equal(schedule.bufferMinutes, 0);
  assert.equal(schedule.remainingBuffer, 0);
  assert.equal(schedule.overflowTasks.length, 0);
  assert.equal(schedule.scheduledBlocks.at(-1).endMin, 660);
});

test("overlapping commitments are counted once and flagged", () => {
  const commitments = [{ start: "09:10", end: "10:00" }, { start: "09:40", end: "10:10" }];
  const schedule = buildSchedule({ ...plan, commitments });
  assert.equal(schedule.fixedMinutes, 60);
  assert.equal(schedule.fixedConflict, true);
});

test("completed work counts toward progress and frees the remaining window", () => {
  const day = { ...plan, startTime: "10:00", tasks: [{ ...draft, completed: true }, call] };
  const schedule = buildSchedule(day);
  assert.equal(schedule.completedMinutes, 60);
  assert.equal(schedule.remainingBuffer, 50);
  assert.equal(schedule.scheduledBlocks.length, 1);
  assert.equal(schedule.scheduledBlocks[0].id, "call");
});

test("dependent tasks wait for prerequisites, including when a prerequisite cannot fit", () => {
  const send = { ...call, dependsOn: ["draft"], deadline: "10:30" };
  const day = { ...plan, tasks: [send, draft] };
  const schedule = buildSchedule(day);
  assert.equal(schedule.scheduledBlocks[0].id, "draft");
  assert.equal(schedule.scheduledBlocks[2].startMin, 610);
  const shortened = buildSchedule({ ...day, endTime: "09:45" });
  assert.equal(shortened.overflowTasks.length, 2);
  assert.equal(shortened.scheduledBlocks.length, 0);
});

test("prerequisites inherit tighter dependent deadlines and priorities instead of being starved", () => {
  const day = {
    startTime: "09:00",
    endTime: "12:00",
    energy: "Moderate",
    tasks: [
      { id: "draft", title: "Draft", priority: "P2", duration: 60, energyFit: "medium" },
      { id: "send", title: "Send", priority: "P1", duration: 15, deadline: "10:30", dependsOn: ["draft"], energyFit: "low" },
      { id: "filler", title: "Filler", priority: "P1", duration: 80, energyFit: "medium" }
    ]
  };
  const schedule = buildSchedule(day);
  assert.equal(schedule.overflowTasks.length, 0);
  const taskIds = Array.from(schedule.scheduledBlocks.filter(b => b.type === "task"), b => b.id);
  assert.deepEqual(taskIds, ["draft", "send", "filler"]);
  const sendBlock = schedule.scheduledBlocks.find(b => b.id === "send");
  assert.ok(sendBlock.endMin <= 630);
});

test("removing a prerequisite blocks dependents until explicitly cleared", () => {
  const day = JSON.parse(JSON.stringify(INITIAL_PLAN));
  removeTaskById(day, "t1");
  const t2 = day.tasks.find(t => t.id === "t2");
  assert.deepEqual(Array.from(t2.dependsOn), ["t1"]);
  const afterRemove = buildSchedule(day);
  assert.match(afterRemove.overflowTasks[0].unscheduledReason, /removed task \(t1\)/);
  assert.notEqual(getSpotlightTask(day, afterRemove).task.id, "t2");
  clearRemovedPrerequisites(day, t2);
  assert.equal(buildSchedule(day).overflowTasks.length, 0);
  assert.match(buildRevisionSummary(day, INITIAL_PLAN), /Prerequisites for .*: none \[t2\]/);
});

test("splitting fits fragmented gaps", () => {
  const fragmented = {
    startTime: "09:00",
    endTime: "12:00",
    commitments: [{ id: "c1", title: "Sync", start: "10:00", end: "11:00" }],
    tasks: [{ id: "big", title: "Big task", priority: "P1", duration: 90 }]
  };
  assert.equal(buildSchedule(fragmented).overflowTasks.length, 1);
  let seq = 100;
  splitTaskById(fragmented, "big", () => `t${++seq}`);
  const afterSplit = buildSchedule(fragmented);
  assert.equal(afterSplit.overflowTasks.length, 0);
  assert.equal(afterSplit.scheduledBlocks.filter(b => b.type === "task").length, 2);
});

test("numeric IDs match HTML controls, dependency references and next actions", () => {
  const day = normalizePlan({
    ...plan,
    commitments: [{ id: 3, start: "10:30", end: "11:00" }],
    nextAction: { taskId: 1, step: "Write a heading" },
    tasks: [{ ...draft, id: 1 }, { ...call, id: 2, dependsOn: [1] }]
  });
  assert.equal(day.commitments[0].id, "3");
  assert.equal(day.tasks[0].id, "1");
  assert.equal(day.tasks[1].dependsOn[0], "1");
  const schedule = buildSchedule(day);
  assert.equal(schedule.overflowTasks.length, 0);
  assert.equal(getSpotlightTask(day, schedule).step, "Write a heading");
});

test("completion advances the remaining window and undo restores it", () => {
  const day = { ...plan, tasks: [{ ...draft }, { ...call, dependsOn: ["draft"] }] };
  setCompleted(day.tasks[0], true, new Date(2027, 0, 1, 9, 45));
  const schedule = buildSchedule(day);
  assert.equal(schedule.scheduledBlocks[0].startMin, 585);
  assert.equal(schedule.remainingBuffer, 65);
  assert.match(buildRevisionSummary(day, plan), /Window: 09:45–11:00/);
  setCompleted(day.tasks[0], false);
  assert.equal(buildSchedule(day).startMin, 540);
  setCompleted(day.tasks[0], true, new Date(2027, 0, 1, 11, 30));
  assert.equal(buildSchedule(day).remainingBuffer, 0);
  assert.equal(buildSchedule(day).overflowTasks.length, 1);
});

test("completed prerequisites stay complete even with a postponed flag", () => {
  const day = { ...plan, tasks: [
    { ...draft, completed: true, postponed: true },
    { ...call, dependsOn: ["draft"] }
  ] };
  const schedule = buildSchedule(day);
  assert.equal(schedule.completedMinutes, 60);
  assert.equal(schedule.overflowTasks.length, 0);
  assert.match(buildRevisionSummary(day, plan), /Completed \(1\)/);
  assert.match(buildRevisionSummary(day, plan), /Postponed \/ P4 \(0\)/);
});

test("inherited deadlines include the transition and protect the P1 when all work cannot fit", () => {
  const day = { ...plan, tasks: [
    { ...draft, duration: 30, priority: "P2" },
    { id: "send", title: "Send", priority: "P1", duration: 15, dependsOn: ["draft"], deadline: "10:00" },
    { ...call, deadline: "09:40" }
  ] };
  const schedule = buildSchedule(day);
  assert.equal(schedule.overflowTasks.length, 1);
  assert.equal(schedule.overflowTasks[0].id, "call");
  assert.equal(schedule.scheduledBlocks[0].id, "draft");
  assert.equal(schedule.scheduledBlocks.at(-1).id, "send");
  assert.equal(schedule.scheduledBlocks.at(-1).endMin, 595);
  day.tasks[2].deadline = "10:15";
  assert.equal(buildSchedule(day).overflowTasks.length, 0);
});

test("the spotlight falls back to the task when a suggested step exceeds its block", () => {
  const day = { ...plan, tasks: [{ ...draft, duration: 5, firstStep: "Outline (10m)" }] };
  assert.equal(getSpotlightTask(day, buildSchedule(day)).step, "Draft");
  day.tasks[0].duration = 10;
  assert.equal(getSpotlightTask(day, buildSchedule(day)).step, "Outline (10m)");

  for (const step of ["Outline 10m", "10 MINUTES drafting", "Write for 10 min", "A 10-minute outline"]) {
    day.tasks[0].firstStep = step;
    day.tasks[0].duration = 5;
    assert.equal(getSpotlightTask(day, buildSchedule(day)).step, "Draft", step);
    day.tasks[0].duration = 10;
    assert.equal(getSpotlightTask(day, buildSchedule(day)).step, step);
  }

  const unitsDay = {
    ...plan,
    tasks: [
      { ...draft, duration: 20, firstStep: "Open $50M Q3 budget sheet" },
      { ...call, duration: 15, firstStep: "Walk 500m to the pharmacy" }
    ]
  };
  assert.equal(getSpotlightTask(unitsDay, buildSchedule(unitsDay)).step, "Open $50M Q3 budget sheet");
  unitsDay.tasks[0].completed = true;
  assert.equal(getSpotlightTask(unitsDay, buildSchedule(unitsDay)).step, "Walk 500m to the pharmacy");

  assert.equal(stepDurationMinutes("Walk 500m to pharmacy (10m)"), 10);
  assert.equal(stepDurationMinutes("Walk 500m to pharmacy, 10m errand"), 10);
  assert.equal(stepDurationMinutes("Review €20m budget 15m"), 15);
});

test("missing IDs get deterministic fallback IDs instead of 'undefined' and do not crash spotlight or diffs", () => {
  const orig = {
    startTime: "09:00",
    endTime: "12:00",
    commitments: [{ title: "Standup", start: "10:00", end: "10:30" }],
    tasks: [{ title: "No ID task", priority: "P1", duration: 30 }]
  };
  const norm = normalizePlan(orig);
  assert.equal(norm.tasks[0].id, "task-1");
  assert.equal(norm.commitments[0].id, "commit-1");
  assert.equal(getSpotlightTask(orig, buildSchedule(orig)).step, "No ID task");

  const edited = {
    ...orig,
    commitments: [
      { title: "Standup", start: "10:00", end: "10:30" },
      { title: "Lunch", start: "11:00", end: "11:30" }
    ]
  };
  assert.match(buildRevisionSummary(edited, orig), /Added commitment: 11:00-11:30 Lunch/);
});

test("fallback IDs avoid explicit IDs and unresolved references, including after removal", () => {
  const day = normalizePlan({
    ...plan,
    tasks: [
      { ...draft, id: "task-2" },
      { ...call, id: null },
      { title: "Send", priority: "P1", duration: 5, dependsOn: ["task-1"] }
    ],
    commitments: [
      { title: "Meeting", start: "10:00", end: "10:15" },
      { id: "commit-1", title: "Break", start: "10:15", end: "10:30" }
    ]
  });
  assert.equal(new Set(day.tasks.map(t => t.id)).size, 3);
  assert.equal(new Set(day.commitments.map(c => c.id)).size, 2);
  assert.equal(day.commitments[1].id, "commit-1");
  assert.match(buildSchedule(day).overflowTasks[0].unscheduledReason, /removed task \(task-1\)/);
  removeTaskById(day, "task-2");
  assert.equal(day.tasks.length, 2);
  assert.equal(day.tasks[0].title, "Call");
  assert.equal(normalizePlan(day).tasks[0].id, day.tasks[0].id);
});

test("a manual correction overrides earlier checkmarks but later completions advance the clock", () => {
  const day = { ...plan, tasks: [{ ...draft }, { ...call }] };
  setCompleted(day.tasks[0], true, new Date(2027, 0, 1, 10, 0));
  setManualStartTime(day, "09:15");
  assert.equal(buildSchedule(day).startMin, 555);
  setCompleted(day.tasks[1], true, new Date(2027, 0, 1, 10, 30));
  assert.equal(buildSchedule(day).startMin, 630);
  assert.match(buildRevisionSummary(day, plan), /Window: 10:30–11:00/);
  setCompleted(day.tasks[1], false);
  assert.equal(buildSchedule(day).startMin, 555);
});

test("clock auto-advance can be paused manually and pauses automatically when editing after hard stop", () => {
  const eveningDay = {
    startTime: "09:00",
    endTime: "17:00",
    tasks: [
      { id: "t1", title: "Task 1", priority: "P1", duration: 30 },
      { id: "t2", title: "Task 2", priority: "P1", duration: 30 },
      { id: "t3", title: "Task 3", priority: "P2", duration: 30 }
    ]
  };
  setCompleted(eveningDay.tasks[0], true, new Date(2027, 0, 1, 19, 0));
  assert.equal(buildSchedule(eveningDay).totalWindow, 0);
  setManualStartTime(eveningDay, "09:00", new Date(2027, 0, 1, 19, 0));
  assert.equal(eveningDay.autoAdvanceClock, false);
  setCompleted(eveningDay.tasks[1], true, new Date(2027, 0, 1, 19, 1));
  const afterSecond = buildSchedule(eveningDay);
  assert.equal(afterSecond.startMin, 540);
  assert.equal(afterSecond.overflowTasks.length, 0);
  assert.equal(afterSecond.scheduledBlocks[0].id, "t3");

  setAutoAdvanceClock(eveningDay, true);
  setCompleted(eveningDay.tasks[1], true, new Date(2027, 0, 1, 10, 0));
  assert.equal(buildSchedule(eveningDay).startMin, 600);
});

test("overlapping commitments remain visible when all active tasks are complete", () => {
  const day = {
    ...plan,
    tasks: [{ ...draft, completed: true }],
    commitments: [{ start: "09:30", end: "10:00" }, { start: "09:45", end: "10:15" }]
  };
  const alerts = capacityAlerts(buildSchedule(day), 1);
  assert.match(alerts, /Fixed commitments overlap/);
  assert.match(alerts, /All active tasks are complete/);
});

test("clearRemovedPrerequisites and splitTaskById handle missing dependsOn and numeric IDs safely", () => {
  const solo = { tasks: [{ id: 2, title: "Solo", priority: "P1", duration: 60 }] };
  assert.doesNotThrow(() => clearRemovedPrerequisites(solo, solo.tasks[0]));
  const mixed = { tasks: [{ id: 1, title: "Keep", priority: "P1", duration: 30 }, { id: 2, title: "Dep", priority: "P1", duration: 60, dependsOn: ["1", "99"] }] };
  clearRemovedPrerequisites(mixed, mixed.tasks[1]);
  assert.deepEqual(Array.from(mixed.tasks[1].dependsOn), ["1"]);
  const part2 = splitTaskById(mixed, "2", () => 101);
  assert.equal(part2.id, "101");
  assert.deepEqual(Array.from(part2.dependsOn), ["2"]);
});

test("repeated splits keep unique names, total duration and downstream dependencies", () => {
  const day = { ...plan, tasks: [{ ...draft, duration: 120 }, { ...call, dependsOn: ["draft"] }] };
  splitTaskById(day, "draft", () => "second");
  splitTaskById(day, "draft", () => "middle");
  const parts = day.tasks.slice(0, 3);
  assert.deepEqual(parts.map(t => t.title), ["Draft (Part 1)", "Draft (Part 2)", "Draft (Part 3)"]);
  assert.equal(parts.reduce((sum, t) => sum + t.duration, 0), 120);
  assert.deepEqual(Array.from(parts[2].dependsOn), ["middle"]);
  assert.deepEqual(day.tasks[3].dependsOn, ["second"]);
  assert.match(buildRevisionSummary(day, plan), /Added: Draft \(Part 3\) \(60m\) \[second\]/);
});

test("structural edits distinguish IDs and titles containing separators", () => {
  const original = { ...plan, tasks: [{ ...draft, id: "a", title: "A|B" }] };
  const edited = { ...plan, tasks: [{ ...draft, id: "a|A", title: "B" }] };
  assert.equal(hasStructuralEdits(edited, original), true);
});

test("postponed prerequisites and dependency cycles report clear unscheduled reasons", () => {
  const postponedDay = {
    startTime: "09:00",
    endTime: "12:00",
    tasks: [
      { ...draft, postponed: true },
      { ...call, dependsOn: ["draft"] }
    ]
  };
  const postponedSchedule = buildSchedule(postponedDay);
  assert.equal(postponedSchedule.overflowTasks.length, 1);
  assert.match(postponedSchedule.overflowTasks[0].unscheduledReason, /Blocked by: Draft \(postponed\)/);

  const cycleDay = {
    startTime: "09:00",
    endTime: "12:00",
    tasks: [
      { id: "a", title: "Task A", priority: "P1", duration: 30, dependsOn: ["b"] },
      { id: "b", title: "Task B", priority: "P1", duration: 30, dependsOn: ["a"] }
    ]
  };
  const cycleSchedule = buildSchedule(cycleDay);
  assert.equal(cycleSchedule.overflowTasks.length, 2);
  assert.match(cycleSchedule.overflowTasks[0].unscheduledReason, /Blocked by:/);
});

test("a missed deadline stays unscheduled even with spare time later", () => {
  const day = { ...plan, startTime: "10:00", tasks: [{ ...call, deadline: "09:30" }] };
  const schedule = buildSchedule(day);
  assert.equal(schedule.overflowTasks.length, 1);
  assert.match(schedule.overflowTasks[0].unscheduledReason, /09:30 deadline/);
  assert.equal(schedule.remainingBuffer, 60);
  assert.equal(getSpotlightTask(day, schedule), null);
});

test("omitted commitments, numeric IDs, and invalid durations initialize and calculate safely", () => {
  const customScript = pureScript
    .replace(/commitments:\s*\[[\s\S]*?\],/, "")
    .replace(/id: "t1"/, "id: 1");
  assert.doesNotThrow(() => runInNewContext(customScript));

  const badDurationSchedule = buildSchedule({
    startTime: "09:00",
    endTime: "11:00",
    tasks: [
      { id: 1, title: "Valid", priority: "UNKNOWN", duration: 30 },
      { id: 2, title: "Missing dur", priority: "P1" }
    ]
  });
  assert.equal(badDurationSchedule.scheduledMinutes, 30);
  assert.equal(badDurationSchedule.overflowTasks.length, 1);
  assert.equal(formatMins(badDurationSchedule.remainingBuffer), "1h 30m");
});

test("completion toggles and energy shifts do not count as structural edits", () => {
  const checkedOff = JSON.parse(JSON.stringify(INITIAL_PLAN));
  checkedOff.tasks[0].completed = true;
  checkedOff.energy = "Low / scattered";
  assert.equal(hasStructuralEdits(checkedOff, INITIAL_STATE), false);

  const reprioritized = JSON.parse(JSON.stringify(INITIAL_PLAN));
  reprioritized.tasks[0].priority = "P2";
  assert.equal(hasStructuralEdits(reprioritized, INITIAL_STATE), true);
});

test("revision includes all edit types, unscheduled delta, and no literal undefined values", () => {
  const edited = { ...plan, tasks: [{ ...draft, duration: 150 }, { ...call, id: "errand", title: "Errand" }] };
  const summary = buildRevisionSummary(edited, plan);
  assert.match(summary, /Draft: 60m → 150m/);
  assert.match(summary, /Removed: Call/);
  assert.match(summary, /Added: Errand/);
  assert.match(summary, /0m → 150m/);
  assert.doesNotMatch(summary, /\bundefined\b/);

  const reprioritized = {
    ...plan,
    commitments: [{ id: "c1", title: "Sync", start: "10:00", end: "10:30" }],
    tasks: [
      { ...draft, priority: "P2", postponed: true },
      { ...call, priority: "P1" }
    ]
  };
  const summary2 = buildRevisionSummary(reprioritized, plan);
  assert.match(summary2, /Draft: P1 → P2/);
  assert.match(summary2, /Postponed: Draft/);
  assert.match(summary2, /Call: P2 → P1/);
  assert.match(summary2, /Added commitment: 10:00-10:30 Sync/);
  assert.doesNotMatch(summary2, /\bundefined\b/);
});
