// Checks that index.json and the app folders agree, and that every watch.js parses, so the phone never lists an app
// it can't install. Run from the repository's root: node .github/scripts/check-gallery.mjs
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";

// The watch refuses a package larger than this, so a larger watch part would never install.
const MAXIMUM_WATCH_PART_BYTES = 16 * 1024;
const REQUIRED_FILES = ["manifest.json", "watch.js"];

const problems = [];
const index = JSON.parse(readFileSync("index.json", "utf8"));
const seenIds = new Set();

for (const entry of index.apps) {
  const label = entry.id ?? "(no id)";
  for (const field of ["id", "name", "description", "version", "folder", "files"])
    if (entry[field] === undefined) problems.push(`${label}: index.json has no ${field}`);
  if (seenIds.has(entry.id)) problems.push(`${label}: listed twice in index.json`);
  seenIds.add(entry.id);
  if (!Number.isInteger(entry.version) || entry.version < 1) problems.push(`${label}: version must be a whole number from 1`);
  if (!existsSync(entry.folder) || !statSync(entry.folder).isDirectory()) {
    problems.push(`${label}: folder ${entry.folder} doesn't exist`);
    continue;
  }
  for (const name of REQUIRED_FILES)
    if (!entry.files?.includes(name)) problems.push(`${label}: index.json doesn't list ${name}`);
  for (const name of entry.files ?? [])
    if (!existsSync(join(entry.folder, name))) problems.push(`${label}: ${name} is listed but missing`);
  const onDisk = readdirSync(entry.folder).filter((name) => statSync(join(entry.folder, name)).isFile());
  for (const name of onDisk)
    if (!entry.files?.includes(name)) problems.push(`${label}: ${name} is in the folder but not in index.json`);

  const manifestPath = join(entry.folder, "manifest.json");
  if (existsSync(manifestPath)) {
    const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
    if (manifest.id !== entry.id) problems.push(`${label}: manifest id is ${manifest.id}`);
    if (manifest.version !== entry.version) problems.push(`${label}: manifest version ${manifest.version}, index.json ${entry.version}`);
    if (manifest.name !== entry.name) problems.push(`${label}: manifest name "${manifest.name}", index.json "${entry.name}"`);
  }

  const scriptPath = join(entry.folder, "watch.js");
  if (existsSync(scriptPath)) {
    const source = readFileSync(scriptPath, "utf8");
    try {
      new vm.Script(source, { filename: scriptPath });
    } catch (error) {
      problems.push(`${label}: watch.js doesn't parse: ${error.message}`);
    }
    const watchPartBytes = statSync(scriptPath).size + (existsSync(manifestPath) ? statSync(manifestPath).size : 0);
    if (watchPartBytes > MAXIMUM_WATCH_PART_BYTES) problems.push(`${label}: watch part is ${watchPartBytes} bytes, over ${MAXIMUM_WATCH_PART_BYTES}`);
  }
}

for (const name of readdirSync(".")) {
  if (name.startsWith(".") || !statSync(name).isDirectory()) continue;
  if (!index.apps.some((entry) => entry.folder === name)) problems.push(`${name}: folder isn't listed in index.json`);
}

if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`All ${index.apps.length} apps check out.`);
