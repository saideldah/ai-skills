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
  getSpotlightTask,
  buildRevisionSummary,
  hasStructuralEdits,
  removeTaskById,
  splitTaskById,
  formatMins
} = runInNewContext(
  pureScript +
  "\n({ INITIAL_PLAN, INITIAL_STATE, buildSchedule, getSpotlightTask, buildRevisionSummary, hasStructuralEdits, removeTaskById, splitTaskById, formatMins })"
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

test("removing a prerequisite cleans dependsOn so dependents stay schedulable, and splitting fits fragmented gaps", () => {
  const day = JSON.parse(JSON.stringify(INITIAL_PLAN));
  removeTaskById(day, "t1");
  const t2 = day.tasks.find(t => t.id === "t2");
  assert.deepEqual(Array.from(t2.dependsOn), []);
  const afterRemove = buildSchedule(day);
  assert.equal(afterRemove.overflowTasks.length, 0);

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
