// @ts-check
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const dir = "skills/workflow/write-less-code";
/** @param {string} file */
const read = (file) => fs.readFileSync(path.join(dir, file), "utf8");
const references = fs.readdirSync(path.join(dir, "references")).map((name) => `references/${name}`);
/** @param {string} file */
const links = (file) =>
  [...read(file).matchAll(/\]\((?!https?:)([^)#]+\.md)\)/g)].map((match) =>
    path.posix.normalize(path.posix.join(path.posix.dirname(file), match[1] ?? "")),
  );

describe("write-less-code references", () => {
  it("are all linked, and every relative link resolves", () => {
    const linked = new Set(["SKILL.md", ...references].flatMap(links));
    for (const target of linked) assert.ok(fs.existsSync(path.join(dir, target)), target);
    for (const file of references) assert.ok(linked.has(file), `orphaned: ${file}`);
  });

  it("require the design references before code is written", () => {
    const skill = read("SKILL.md");
    const step = skill.slice(skill.indexOf("### Step 2:"), skill.indexOf("### Step 3:"));
    for (const name of [
      "design-principles",
      "function-shape",
      "naming-rules",
      "module-boundaries",
      "pattern-choice",
      "file-splitting",
      "failure-contracts",
    ]) {
      assert.ok(step.includes(`](references/${name}.md)`), name);
    }
    assert.match(step, /Write no code while a matching reference is unread/);
    assert.match(skill, /\*\*References read:\*\*/);
  });
});
