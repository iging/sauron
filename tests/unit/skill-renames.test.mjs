// @ts-check
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { buildSkillRenames } from "../../scripts/skills/build-skill-renames.mjs";
import { listDepartments, listSkills } from "../../dist/adapters/installer.js";
import {
  loadSkillRenames,
  oldSkillFolderNames,
  planSkillUpgrade,
} from "../../dist/adapters/skill-renames.js";
import { configPlan, parseConfig } from "../../dist/adapters/config.js";

const ROOT = path.resolve(".");
const table = loadSkillRenames(ROOT);
const skills = listSkills(ROOT, listDepartments(ROOT));
const catalog = new Set(skills.map((skill) => `${skill.department}/${skill.name}`));

describe("Shipped skill rename table", () => {
  it("matches the full rename map it is built from", () => {
    assert.deepEqual(table, buildSkillRenames(ROOT));
    assert.ok(Object.entries(table.renames).length > 300);
  });

  it("only points at skills the catalog has", () => {
    const targets = [
      ...Object.values(table.renames),
      ...Object.values(table.retired),
      ...Object.values(table.containers).flat(),
    ];
    for (const target of targets) assert.ok(catalog.has(target), target);
  });
});

describe("planSkillUpgrade", () => {
  const OLD_VERSION_2 = `# my notes
version: "2.0.0"
project:
  name: sample
runtimes:
  claude: true
skills:
  - architecture/api-design
  - frontend/design-engineering
  - workflow/autonomous-dev
  - workflow/prompt-engineering
  - workflow/lean-code
  - quality/write-a-test
  - architecture/define-core-domains
`;

  it("rewrites old IDs, drops a removed group, and keeps comments", () => {
    const plan = planSkillUpgrade(OLD_VERSION_2, table, catalog);
    assert.equal(plan.changed, true);
    assert.deepEqual(plan.unknown, []);
    assert.match(plan.content, /# my notes/);
    for (const id of [
      "architecture/rest-api-guide",
      "frontend/design-suite",
      "workflow/autonomous-dev-suite",
      "workflow/write-less-code",
      "quality/write-tests",
      "architecture/define-core-domains",
    ]) {
      assert.match(plan.content, new RegExp(id));
    }
    assert.doesNotMatch(plan.content, /workflow\/prompt-engineering/);
    assert.equal(plan.containers[0]?.id, "workflow/prompt-engineering");
    assert.ok((plan.containers[0]?.candidates.length ?? 0) > 0);
    const config = parseConfig(plan.content);
    assert.ok(configPlan(config, ROOT).skills.length > 0, "the result is a valid config");
  });

  it("also upgrades the list of an older config that keeps it under init", () => {
    const raw = `version: "1.0.0"\ninit:\n  skills:\n    - workflow/lean-code\n`;
    const plan = planSkillUpgrade(raw, table, catalog);
    assert.match(plan.content, /workflow\/write-less-code/);
  });

  it("replaces a retired skill and reports it", () => {
    const [from, replacedBy] = Object.entries(table.retired)[0] ?? [];
    assert.ok(from && replacedBy);
    const plan = planSkillUpgrade(`version: "2.0.0"\nskills:\n  - ${from}\n`, table, catalog);
    assert.deepEqual(plan.retired, [{ from, replacedBy }]);
    assert.match(plan.content, new RegExp(replacedBy));
  });

  it("reports an ID it does not know and keeps it", () => {
    const plan = planSkillUpgrade(`version: "2.0.0"\nskills:\n  - custom/not-a-skill\n  - workflow/lean-code\n`, table, catalog);
    assert.deepEqual(plan.unknown, ["custom/not-a-skill"]);
    assert.match(plan.content, /custom\/not-a-skill/);
  });

  it("changes nothing when the config already uses current names", () => {
    const raw = `version: "2.0.0"\nskills:\n  - workflow/write-less-code\n  - workflow\n`;
    const plan = planSkillUpgrade(raw, table, catalog);
    assert.equal(plan.changed, false);
    assert.equal(plan.content, raw);
  });

  it("lists old folder names but never a name the catalog still uses", () => {
    const names = oldSkillFolderNames(table, new Set(skills.map((skill) => skill.name)));
    assert.ok(names.has("lean-code"));
    assert.ok(names.has("autonomous-dev"));
    for (const name of skills.map((skill) => skill.name)) assert.ok(!names.has(name), name);
  });

  it("keeps CRLF line endings", () => {
    const plan = planSkillUpgrade(OLD_VERSION_2.replace(/\n/g, "\r\n"), table, catalog);
    assert.ok(plan.content.includes("\r\n"));
    assert.ok(!/[^\r]\n/.test(plan.content));
  });
});

describe("Rename map stays out of the package", () => {
  it("is excluded while the small table ships", () => {
    const pack = JSON.parse(fs.readFileSync("package.json", "utf8"));
    assert.ok(pack.files.includes("!scripts/skills/rename-map.json"));
    assert.ok(pack.files.includes("config"));
  });
});
