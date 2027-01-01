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
  computeTopOutcomes,
  quadrantForPriority,
  serializePlanForHtml,
  removeTaskById,
  clearRemovedPrerequisites,
  setCompleted,
  setAutoAdvanceClock,
  setManualStartTime,
  stepDurationMinutes,
  normalizePlan,
  splitTaskById,
  fromMinutes,
  formatMins
} = runInNewContext(
  pureScript +
  "\n({ INITIAL_PLAN, INITIAL_STATE, buildSchedule, capacityAlerts, getSpotlightTask, buildRevisionSummary, hasStructuralEdits, computeTopOutcomes, quadrantForPriority, serializePlanForHtml, removeTaskById, clearRemovedPrerequisites, setCompleted, setAutoAdvanceClock, setManualStartTime, stepDurationMinutes, normalizePlan, splitTaskById, fromMinutes, formatMins })"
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

test("low-priority tasks with intra-day deadlines never evict unconstrained P1 tasks when overloaded", () => {
  const overloaded = {
    startTime: "14:00",
    endTime: "16:00",
    tasks: [
      { id: "p1_goal", title: "Submit fellowship application", priority: "P1", duration: 90, energyFit: "high" },
      { id: "p3_survey", title: "Optional snack survey", priority: "P3", duration: 40, deadline: "15:45", energyFit: "low" }
    ]
  };
  const schedule = buildSchedule(overloaded);
  const scheduledIds = Array.from(schedule.scheduledBlocks.filter(b => b.type === "task"), b => b.id);
  assert.deepEqual(scheduledIds, ["p1_goal"]);
  assert.equal(schedule.overflowTasks.length, 1);
  assert.equal(schedule.overflowTasks[0].id, "p3_survey");
  assert.equal(getSpotlightTask(overloaded, schedule).task.id, "p1_goal");
});

test("fan-in prerequisites and gap-constrained P1s are protected against lower-priority deadlines", () => {
  const fanIn = {
    startTime: "09:00",
    endTime: "12:00",
    tasks: [
      { id: "a", title: "Prereq A", priority: "P2", duration: 40 },
      { id: "b", title: "Prereq B", priority: "P2", duration: 40 },
      { id: "c", title: "Release", priority: "P1", duration: 20, deadline: "11:00", dependsOn: ["a", "b"] },
      { id: "x", title: "Optional Survey", priority: "P3", duration: 30, deadline: "10:15" }
    ]
  };
  const fanInSchedule = buildSchedule(fanIn);
  assert.deepEqual(Array.from(fanInSchedule.overflowTasks, t => t.id), ["x"]);
  const releaseBlock = fanInSchedule.scheduledBlocks.find(b => b.id === "c");
  assert.ok(releaseBlock && releaseBlock.endMin <= 660);

  // Gap-constrained P1 (45m only fits 09:00-10:00) coexists with P2 (20m due 11:20, fits 11:00-11:30)
  const gapConstrained = {
    startTime: "09:00",
    endTime: "11:30",
    commitments: [{ id: "m1", title: "Sync", start: "10:00", end: "11:00" }],
    tasks: [
      { id: "deep_p1", title: "Deep P1", priority: "P1", duration: 45 },
      { id: "quick_p2", title: "Quick P2", priority: "P2", duration: 20, deadline: "11:20" }
    ]
  };
  const gapSchedule = buildSchedule(gapConstrained);
  assert.equal(gapSchedule.overflowTasks.length, 0);
  assert.deepEqual(
    Array.from(gapSchedule.scheduledBlocks.filter(b => b.type === "task"), b => b.id),
    ["deep_p1", "quick_p2"]
  );
});

test("checking off tasks on a different date or Tomorrow-labeled plan does not collapse the schedule", () => {
  const datedTomorrow = {
    planDate: "2027-01-02",
    dateLabel: "Saturday, Jan 2",
    startTime: "09:00",
    endTime: "17:00",
    tasks: [
      { id: "prep", title: "Prep tonight", priority: "P2", duration: 15 },
      { id: "main", title: "Tomorrow P1", priority: "P1", duration: 60 }
    ]
  };
  setCompleted(datedTomorrow.tasks[0], true, new Date(2027, 0, 1, 21, 30));
  const sched1 = buildSchedule(datedTomorrow);
  assert.equal(sched1.startMin, 540);
  assert.equal(sched1.totalWindow, 480);
  assert.equal(sched1.overflowTasks.length, 0);

  const labeledTomorrow = {
    dateLabel: "Tomorrow",
    startTime: "09:00",
    endTime: "17:00",
    tasks: [
      { id: "prep2", title: "Prep tonight", priority: "P2", duration: 15 },
      { id: "main2", title: "Tomorrow P1", priority: "P1", duration: 60 }
    ]
  };
  setCompleted(labeledTomorrow.tasks[0], true, new Date(2027, 0, 1, 22, 0));
  const sched2 = buildSchedule(labeledTomorrow);
  assert.equal(sched2.startMin, 540);
  assert.equal(sched2.overflowTasks.length, 0);
});

test("midnight (00:00) and evening overnight windows schedule cleanly while daytime reversed windows fail", () => {
  const eveningToMidnight = buildSchedule({
    startTime: "18:00",
    endTime: "00:00",
    tasks: [{ id: "study", title: "Evening study", priority: "P1", duration: 90, deadline: "00:00" }]
  });
  assert.equal(eveningToMidnight.invalidWindow, false);
  assert.equal(eveningToMidnight.totalWindow, 360);
  assert.equal(eveningToMidnight.overflowTasks.length, 0);

  const nightShift = buildSchedule({
    startTime: "22:00",
    endTime: "02:00",
    commitments: [{ id: "brk", title: "Midnight Reset", start: "00:30", end: "01:00", category: "break" }],
    tasks: [
      { id: "deploy", title: "Deploy", priority: "P1", duration: 60 },
      { id: "verify", title: "Verify", priority: "P1", duration: 30, earliestStart: "01:00", deadline: "01:45" }
    ]
  });
  assert.equal(nightShift.invalidWindow, false);
  assert.equal(nightShift.totalWindow, 240);
  assert.equal(nightShift.overflowTasks.length, 0);
  const verifyBlock = nightShift.scheduledBlocks.find(b => b.id === "verify");
  assert.equal(fromMinutes(verifyBlock.startMin), "01:00");
  assert.equal(fromMinutes(verifyBlock.endMin), "01:30");

  const daytimeTypo = buildSchedule({ startTime: "14:00", endTime: "13:00", tasks: [draft] });
  assert.equal(daytimeTypo.invalidWindow, true);
});

test("schema normalization handles missing endTime, HH:MM:SS, string durations, lowercase priority, and </script> escaping", () => {
  const partial = {
    startTime: "09:00:00",
    tasks: [
      { id: "s1", title: "String duration", priority: "p1", duration: "45m" },
      { id: "s2", title: "Hour minute string", priority: "p2", duration: "1h 15m", deadline: "16:30:00" }
    ]
  };
  const sched = buildSchedule(partial);
  assert.equal(sched.invalidWindow, false);
  assert.equal(sched.overflowTasks.length, 0);
  assert.equal(sched.scheduledMinutes, 120);
  const rev = buildRevisionSummary(partial, partial);
  assert.doesNotMatch(rev, /\bundefined\b/);
  assert.match(rev, /Window: 09:00–17:00/);

  // Verify </script> inside task text cannot break inline HTML <script> parsing when serialized via serializePlanForHtml
  const dangerousPlan = {
    startTime: "09:00",
    endTime: "17:00",
    tasks: [{ id: "xss", title: "Fix </script> escaping in template", priority: "P1", duration: 30 }]
  };
  const injectedHtml = html.replace(
    /\/\/ === BEGIN INITIAL_PLAN ===[\s\S]*?\/\/ === END INITIAL_PLAN ===/,
    `const INITIAL_PLAN = ${serializePlanForHtml(dangerousPlan)};`
  );
  const extracted = injectedHtml.match(/<script>([\s\S]*?)<\/script>/)[1];
  assert.doesNotThrow(() => new Script(extracted));
  const parsedTitle = runInNewContext(
    extracted.slice(0, extracted.indexOf("// Event delegation")) + "\nINITIAL_PLAN.tasks[0].title"
  );
  assert.equal(parsedTitle, "Fix </script> escaping in template");
});

test("low-energy selection promotes lighter ready work safely and mixed energy phrases parse morning peaks", () => {
  const lowInitial = { ...JSON.parse(JSON.stringify(INITIAL_PLAN)), energy: "Low / scattered" };
  const lowSched = buildSchedule(lowInitial);
  assert.equal(lowSched.overflowTasks.length, 0);
  assert.equal(lowSched.scheduledBlocks.find(b => b.type === "task").id, "t4");

  const morningMixed = buildSchedule({
    startTime: "09:00",
    endTime: "12:00",
    energy: "High in morning, low after 15:00",
    tasks: [
      { id: "deep", title: "Deep", priority: "P1", duration: 45, energyFit: "high" },
      { id: "admin", title: "Admin", priority: "P1", duration: 30, energyFit: "low" }
    ]
  });
  assert.equal(morningMixed.scheduledBlocks[0].id, "deep");

  const afternoonMixed = buildSchedule({
    startTime: "15:30",
    endTime: "17:00",
    energy: "High in morning, low after 15:00",
    tasks: [
      { id: "deep", title: "Deep", priority: "P1", duration: 45, energyFit: "high" },
      { id: "admin", title: "Admin", priority: "P1", duration: 30, energyFit: "low" }
    ]
  });
  assert.equal(afternoonMixed.scheduledBlocks[0].id, "admin");
});

test("explicit nonNegotiables time ranges block work and deleted anchors surface boundary warnings", () => {
  const soccerDay = {
    startTime: "15:00",
    endTime: "18:00",
    nonNegotiables: ["16:30–17:30 Kid's soccer game"],
    commitments: [],
    tasks: [
      { id: "deck", title: "Forecast Deck", priority: "P1", duration: 120 },
      { id: "call_mom", title: "Call parent", priority: "P1", duration: 30 }
    ]
  };
  const sched = buildSchedule(soccerDay);
  assert.ok(sched.scheduledBlocks.some(b => b.type === "commitment" && b.startMin === 990 && b.endMin === 1050));
  assert.deepEqual(Array.from(sched.scheduledBlocks.filter(b => b.type === "task"), b => b.id), ["call_mom"]);
  assert.match(sched.overflowTasks[0].unscheduledReason, /split to fit/i);

  const missingLunch = JSON.parse(JSON.stringify(INITIAL_PLAN));
  missingLunch.commitments = missingLunch.commitments.filter(c => c.id !== "c2");
  const lunchSched = buildSchedule(missingLunch);
  assert.equal(lunchSched.unbackedNonNegotiables.length, 1);
  assert.match(capacityAlerts(lunchSched, 3), /Protected boundary check/);
});

test("30-55m tasks split cleanly, P3 quadrant round-trips, >90m blocks warn, and topOutcomes track completion", () => {
  const day = JSON.parse(JSON.stringify(INITIAL_PLAN));
  const second = splitTaskById(day, "t3", () => "t3_part2");
  assert.ok(second);
  assert.equal(day.tasks.find(t => t.id === "t3").duration + second.duration, 45);

  assert.equal(quadrantForPriority("P3", "important-not-urgent"), "important-not-urgent");
  assert.equal(quadrantForPriority("P3", "urgent-not-important"), "urgent-not-important");

  const marathonSched = buildSchedule({
    startTime: "09:00",
    endTime: "14:00",
    tasks: [{ id: "m", title: "Marathon", priority: "P1", duration: 150 }]
  });
  assert.match(capacityAlerts(marathonSched, 1), /Break check/);

  // Outcomes cross off as matching tasks complete and stay preserved across minor duration tweaks
  const tweaked = JSON.parse(JSON.stringify(INITIAL_PLAN));
  tweaked.tasks.find(t => t.id === "t4").duration = 20;
  let outcomes = computeTopOutcomes(tweaked, buildSchedule(tweaked), INITIAL_STATE);
  assert.equal(outcomes[0].text, "Finish and send client proposal before 16:00");
  assert.equal(outcomes[0].done, false);

  tweaked.tasks.find(t => t.id === "t1").completed = true;
  outcomes = computeTopOutcomes(tweaked, buildSchedule(tweaked), INITIAL_STATE);
  assert.equal(outcomes[0].done, false); // t2 still incomplete

  tweaked.tasks.find(t => t.id === "t2").completed = true;
  outcomes = computeTopOutcomes(tweaked, buildSchedule(tweaked), INITIAL_STATE);
  assert.equal(outcomes[0].done, true); // both t1 and t2 complete
});

test("DOM runtime supports two-stage first-step completion, persistence, undo, deadline clearing, and Escape modal close", () => {
  const elements = new Map();
  const docListeners = {};
  const storage = new Map();
  const makeEl = (id) => ({
    id,
    value: "",
    textContent: "",
    innerHTML: "",
    checked: true,
    className: "",
    style: { display: "none", width: "0%" },
    dataset: {},
    options: [],
    attributes: {},
    listeners: {},
    focused: false,
    classList: {
      classes: new Set(),
      add(c) { this.classes.add(c); },
      remove(c) { this.classes.delete(c); },
      contains(c) { return this.classes.has(c); },
      toggle(c, force) {
        const next = force !== undefined ? force : !this.classes.has(c);
        if (next) this.classes.add(c); else this.classes.delete(c);
        return next;
      }
    },
    setAttribute(k, v) { this.attributes[k] = v; },
    appendChild(child) { this.options.push(child); },
    addEventListener(type, fn) { this.listeners[type] = fn; },
    focus() { this.focused = true; },
    select() {}
  });
  const document = {
    body: makeEl("body"),
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, makeEl(id));
      return elements.get(id);
    },
    createElement(tag) { return makeEl(tag); },
    addEventListener(type, fn) { docListeners[type] = fn; },
    execCommand() {}
  };
  const localStorage = {
    getItem(k) { return storage.has(k) ? storage.get(k) : null; },
    setItem(k, v) { storage.set(k, String(v)); }
  };

  const ctx = {
    document,
    localStorage,
    navigator: {},
    Date, Math, JSON, Number, String, Boolean, Array, Object, Set, Map, RegExp, parseInt, Infinity, isNaN
  };
  runInNewContext(script + "\n;globalThis.__getState = () => state;", ctx);

  // 1. Two-stage firstStep completion does not complete the full 45m block prematurely
  const stepBtn = elements.get("completeStepBtn");
  assert.equal(stepBtn.style.display, "inline-flex");
  stepBtn.listeners.click({ currentTarget: stepBtn });
  assert.equal(ctx.__getState().tasks[0].firstStepDone, true);
  assert.equal(ctx.__getState().tasks[0].completed, false);
  assert.match(elements.get("nextActionText").textContent, /In progress:/);
  assert.equal(stepBtn.style.display, "none");

  // 2. Remove task -> Undo restores it and persists to localStorage
  const countBefore = ctx.__getState().tasks.length;
  docListeners.click({ target: { closest: () => ({ dataset: { action: "remove", id: "t4" } }) } });
  assert.equal(ctx.__getState().tasks.length, countBefore - 1);
  assert.match(elements.get("undoBanner").innerHTML, /Removed task/);
  docListeners.click({ target: { closest: () => ({ dataset: { action: "undo-last" } }) } });
  assert.equal(ctx.__getState().tasks.length, countBefore);
  assert.ok(storage.size > 0);

  // 3. Clear deadline inline
  assert.equal(ctx.__getState().tasks[0].deadline, "16:00");
  docListeners.click({ target: { closest: () => ({ dataset: { action: "clear-deadline", id: "t1" } }) } });
  assert.equal(ctx.__getState().tasks[0].deadline, undefined);

  // 4. Open modal & close with Escape
  elements.get("reviseBtn").listeners.click();
  assert.equal(elements.get("reviseModal").classList.contains("open"), true);
  docListeners.keydown({ key: "Escape" });
  assert.equal(elements.get("reviseModal").classList.contains("open"), false);
});
