const test = require("node:test");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, symlinkSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { webcrypto } = require("node:crypto");
const { Script, runInNewContext } = require("node:vm");
const { readRecord, revise, advance } = require("../scripts/record.cjs");
const fixture = require("./fictional-plan.json");
const items = readRecord(fixture);
const html = readFileSync(join(__dirname, "../assets/templates/dashboard.html"), "utf8");
const model = html.match(/<script id="model">([\s\S]*?)<\/script>/)[1];
const { schedule, progress, habitStats, monday } = runInNewContext(
  model + "\n({ schedule, progress, habitStats, monday })", { crypto: webcrypto }
);

test("the browser script parses and the fixture connects each horizon to the vision", () => {
  new Script(html.match(/<script>([\s\S]*?)<\/script>/)[1]);
  const chain = [];
  for (let item = items.get("task"); item; item = items.get(item.parent)) chain.push(item.type);
  assert.deepEqual(chain, ["action", "week", "month", "project", "quarter", "result", "objective",
    "priority", "three", "five", "ten", "aspiration", "vision"]);
});

test("draft decisions leave the approved objective alone, and approval keeps the old target", () => {
  const objective = items.get("o");
  const proposed = { id: "proposal", type: "decision", title: "Lower the target", state: "draft",
    parent: "o", expected: "Eight students" };
  const draft = revise(fixture, [proposed]);
  assert.equal(readRecord(draft).get("o").target, 10);
  const updated = revise(draft, [{ ...proposed, state: "confirmed" }, { ...objective, target: 8 }]);
  assert.equal(readRecord(updated).get("o").target, 8);
  assert.equal(readRecord(updated).get("measurement").amount, 2);
  assert.equal(readRecord(fixture).get("o").target, 10);
  assert.equal(advance(fixture, updated), updated);
  assert.throws(() => advance(updated, draft), /Older or conflicting/);
  const branch = revise(draft, [{ ...objective, target: 12 }]);
  assert.throws(() => advance(updated, branch), /Older or conflicting/);
});

test("reject missing, circular, unapproved and duplicate links", () => {
  const task = items.get("task");
  assert.throws(() => revise(fixture, [{ ...task, parent: "missing" }]), /Missing linked/);
  assert.throws(() => revise(fixture, [{ ...task, parent: "o" }]), /parent type/);
  assert.throws(() => revise(fixture, [{ ...items.get("w"), depends: [task.id] }]), /Circular/);
  assert.throws(() => revise(fixture, [{ ...items.get("w"), state: "draft" }]), /Confirm linked/);
  assert.throws(() => revise(fixture, [{ ...items.get("h1"), id: "new", title: "Another walk" }]), /Already recorded/);
  assert.throws(() => revise(fixture, [{ ...items.get("cap"), id: "new", date: "2027-01-08" }]), /Already recorded/);
});

test("validate dates, ranges, input types and local image sources", () => {
  const edit = changes => revise(fixture, [{ ...items.get("a"), ...changes }]);
  assert.throws(() => edit({ image: "https://example.org/private.png" }), /local JPEG/);
  assert.throws(() => edit({ image: "data:image/svg+xml;base64,YQ==" }), /local JPEG/);
  assert.throws(() => revise(fixture, [{ ...items.get("v"), id: "a" }]), /changed type/);
  assert.throws(() => revise(fixture, [{ ...items.get("task"), date: "2027-02-29" }]), /date/);
  assert.throws(() => revise(fixture, [{ ...items.get("work"), rating: 11 }]), /0 and 10/);
  assert.throws(() => revise(fixture, [{ ...items.get("h"), days: "3" }]), /number/);
});

test("progress uses the latest confirmed measurement and supports a decreasing target", () => {
  const goal = { ...items.get("o"), baseline: 10, target: 2 };
  const initial = items.get("measurement");
  const second = { ...initial, amount: 6, date: "2027-01-06" };
  const draft = { ...initial, amount: 1, date: "2027-01-07", state: "draft" };
  assert.equal(progress(goal, [second, draft, initial]).percent, 50);
  assert.equal(progress(goal, [draft]), null);
  assert.equal(progress({ ...goal, target: 10 }, [second]), null);
});

test("capacity includes protected conflicts and excludes adjacent blocks from overlaps", () => {
  const task = items.get("task");
  const dinner = items.get("dinner");
  const result = schedule([task, dinner]);
  assert.equal(result.total - items.get("cap").minutes, 15);
  assert.deepEqual([...result.conflicts].sort(), ["dinner", "task"]);
  assert.equal(schedule([{ ...task, end: dinner.start }, dinner]).conflicts.size, 0);
});

test("weekly consistency uses local calendar dates across year boundaries", () => {
  const log = date => ({ date, entry: "Done" });
  const result = habitStats([log("2026-12-31"), log("2027-01-01"), log("2027-01-03")], "2027-01-02");
  assert.equal(monday("2027-01-02"), "2026-12-28");
  assert.equal(result.streak, 2);
  assert.equal(result.week, 2);
});

test("the helper creates, checks and updates a private record without overwriting stale changes", t => {
  const dir = mkdtempSync(join(tmpdir(), "personal-os-test-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, "record.json");
  const script = join(__dirname, "../scripts/record.cjs");
  const run = (command, data) => JSON.parse(execFileSync(process.execPath, [script, command, file],
    { input: JSON.stringify(data), stdio: "pipe" }));
  const base = run("create", fixture.history[0].changes);
  const update = { ...base, changes: [{ ...items.get("task"), status: "Completed" }] };
  const revised = run("apply", update);
  assert.throws(() => run("apply", update), /record changed/);
  assert.throws(() => run("create", fixture.history[0].changes), /already exists/);
  assert.deepEqual(run("check"), revised);
  const current = JSON.parse(readFileSync(file, "utf8"));
  assert.equal(readRecord(current).get("task").status, "Completed");
  assert.throws(() => run("import", fixture), /Different plans/);
  const next = revise(current, [{ ...items.get("cap"), mode: "Normal" }]);
  assert.equal(run("import", next).count, 3);
  assert.throws(() => run("import", current), /Older or conflicting/);
  assert.equal(run("check").count, 3);
});

test("first import creates a private file and refuses unsafe destinations", { skip: process.platform === "win32" }, t => {
  const dir = mkdtempSync(join(tmpdir(), "personal-os-test-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, "record.json");
  const script = join(__dirname, "../scripts/record.cjs");
  const run = target => execFileSync(process.execPath, [script, "import", target],
    { input: JSON.stringify(fixture), stdio: "pipe" });
  run(file);
  assert.equal(statSync(file).mode & 0o777, 0o600);
  assert.deepEqual(JSON.parse(readFileSync(file, "utf8")), fixture);
  const alias = join(dir, "alias.json");
  symlinkSync(file, alias);
  assert.throws(() => run(alias), /regular file/);
  chmodSync(file, 0o644);
  assert.throws(() => run(file), /0600/);
  chmodSync(dir, 0o755);
  assert.throws(() => run(file), /0700/);
  chmodSync(dir, 0o700);
  mkdirSync(join(dir, ".git"));
  assert.throws(() => run(file), /outside Git/);
});
