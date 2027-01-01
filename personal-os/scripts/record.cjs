// Load only the packaged model. Personal records are always parsed as JSON data.
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const vm = require("node:vm");
const { webcrypto } = require("node:crypto");

const html = fs.readFileSync(path.join(__dirname, "../assets/templates/dashboard.html"), "utf8");
const model = html.match(/<script id="model">([\s\S]*?)<\/script>/)[1];
const { empty, readRecord, revise, advance } = vm.runInNewContext(
  model + "\n({ empty, readRecord, revise, advance })", { crypto: webcrypto }
);

function read(file) {
  const record = JSON.parse(fs.readFileSync(file, "utf8"));
  readRecord(record);
  return record;
}

function summary(record) {
  return { id: record.id, revision: record.history.at(-1)?.id ?? null, count: record.history.length };
}

function privateDestination(file) {
  const dir = path.dirname(file);
  const folder = fs.lstatSync(dir);
  if (!folder.isDirectory()) throw new Error("Choose a local directory, not a symlink.");
  if (process.platform !== "win32" && (folder.uid !== process.getuid() || (folder.mode & 0o077))) {
    throw new Error("Choose a directory accessible only to your account (0700).");
  }
  for (let parent = fs.realpathSync(dir); ; parent = path.dirname(parent)) {
    if (fs.existsSync(path.join(parent, ".git"))) throw new Error("Keep personal records outside Git repositories.");
    if (parent === path.dirname(parent)) break;
  }
  const existing = fs.lstatSync(file, { throwIfNoEntry: false });
  if (existing && (!existing.isFile() || existing.nlink > 1)) {
    throw new Error("Choose a regular file without symbolic or hard links.");
  }
  if (existing && process.platform !== "win32" && (existing.uid !== process.getuid() || (existing.mode & 0o077))) {
    throw new Error("Choose a record accessible only to your account (0600).");
  }
  return Boolean(existing);
}

function update(file, operation, input) {
  const lock = file + ".lock";
  fs.mkdirSync(lock, { mode: 0o700 });
  const temp = path.join(lock, "next.json");
  try {
    const exists = privateDestination(file);
    let next;
    if (operation === "create") {
      if (exists) throw new Error("Record already exists.");
      next = revise(empty(), input);
    } else if (operation === "import" && !exists) {
      readRecord(input);
      next = input;
    } else {
      const current = read(file);
      if (operation === "import") {
        next = advance(current, input);
      } else {
        const base = summary(current);
        if (input.id !== base.id || input.revision !== base.revision) {
          throw new Error("The record changed. Read the latest revision and reconcile before saving.");
        }
        next = revise(current, input.changes);
      }
    }
    fs.writeFileSync(temp, JSON.stringify(next, null, 2) + "\n", { mode: 0o600, flag: "wx" });
    if (!exists) fs.linkSync(temp, file);
    else fs.renameSync(temp, file);
    return summary(read(file));
  } finally {
    if (fs.existsSync(temp)) fs.unlinkSync(temp);
    fs.rmdirSync(lock);
  }
}

if (require.main === module) {
  try {
    const [operation, destination] = process.argv.slice(2);
    if (!["check", "create", "apply", "import"].includes(operation)) {
      throw new Error("Usage: node record.cjs check|create|apply|import [private/record.json]");
    }
    const file = path.resolve(destination || path.join(os.homedir(), ".personal-os", "record.json"));
    let result;
    if (operation === "check") {
      result = summary(read(file));
    } else {
      const input = JSON.parse(fs.readFileSync(0, "utf8"));
      if (!destination && ["create", "import"].includes(operation)) {
        fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
      }
      result = update(file, operation, input);
    }
    console.log(JSON.stringify(result));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

module.exports = { readRecord, empty, revise, advance };
