// @ts-check
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { skillFileOutputs } from "../../dist/adapters/installer.js";

const SKILLS = [
  "skills/architecture/define-core-domains",
  "skills/architecture/define-enterprise-context",
  "skills/workflow/engineering-loop-suite",
];

/** @param {string} dir @returns {string[]} */
const markdown = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return markdown(full);
    return entry.name.endsWith(".md") ? [full] : [];
  });

/** @param {string} file */
const read = (file) => fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");

describe("Project context skills", () => {
  it("ship the same output contract with each skill", () => {
    const [first, ...rest] = SKILLS.map((dir) => read(path.join(dir, "references/output-contract.md")));
    assert.match(first ?? "", /docs\/context\//);
    for (const copy of rest) assert.equal(copy, first);
  });

  it("no longer write nested project folders or require placeholders", () => {
    const files = [...SKILLS, "skills/architecture/propose-folder-structure"].flatMap(markdown);
    for (const file of files) {
      const text = read(file);
      assert.doesNotMatch(text, /projects\/<project-name>/, file);
      assert.doesNotMatch(text, /\[PLACEHOLDER/, file);
      assert.doesNotMatch(text, /23 domain directories|45 specification templates/, file);
    }
  });

  it("install every basis file under the skill's references folder", () => {
    for (const [dir, folder] of [
      [SKILLS[0], "core-domains"],
      [SKILLS[1], "software-engineering"],
      [SKILLS[2], "engineering-loop"],
    ]) {
      const name = path.basename(dir ?? "");
      const installed = new Set(
        skillFileOutputs(path.resolve(dir ?? ""), name, [".agents/skills"]).map((out) => out.relativePath),
      );
      const basis = markdown(path.join("context", folder ?? ""));
      assert.ok(basis.length > 0, folder);
      for (const file of basis) {
        const rel = path.relative(path.join("context", folder ?? ""), file).split(path.sep).join("/");
        assert.ok(installed.has(`.agents/skills/${name}/references/${folder}/${rel}`), rel);
      }
    }
  });

  it("merge only basis files that exist, and each into one output", () => {
    const contract = read(path.join(SKILLS[0] ?? "", "references/output-contract.md"));
    const table = contract.slice(contract.indexOf("Merge map:"), contract.indexOf("When two files could still"));
    const rows = table.split("\n").filter((line) => line.startsWith("| `"));
    const basis = new Set(markdown("context").map((file) => path.basename(file)));
    /** @type {string[]} */
    const merged = [];

    assert.ok(rows.length > 10);
    for (const row of rows) {
      const [, , sources = ""] = row.split("|");
      const names = [...sources.matchAll(/`([a-z0-9-]+\.md)`/g)].map((m) => m[1] ?? "");
      for (const name of names) assert.ok(basis.has(name), name);
      merged.push(...names);
    }
    assert.equal(new Set(merged).size, merged.length);
  });

  it("resolve every relative link inside the installed skill folder", () => {
    for (const dir of SKILLS) {
      for (const file of markdown(dir)) {
        for (const [, target] of read(file).matchAll(/\]\((?!https?:)([^)#]+\.md)\)/g)) {
          if (target?.includes("propose-folder-structure")) continue;
          assert.ok(fs.existsSync(path.join(path.dirname(file), target ?? "")), `${file} -> ${target}`);
        }
      }
    }
  });
});
