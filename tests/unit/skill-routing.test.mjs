// @ts-check
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  loadSkillCatalog,
  rankSkills,
} from "../../dist/adapters/skill-finder.js";

/** @type {{ task: string, expect: string[] }[]} */
const CASES = JSON.parse(
  fs.readFileSync("tests/fixtures/skill-routing-cases.json", "utf8"),
);

/** Floor measured on the shipped catalog. Raise it when routing improves. */
const MIN_TOP_THREE = 65;

describe("Skill routing on the real catalog", () => {
  const { documents } = loadSkillCatalog("skills", ".");
  const names = new Set(documents.map((doc) => doc.name));

  it("expects only skill names that exist", () => {
    const unknown = CASES.flatMap((c) => c.expect).filter((n) => !names.has(n));
    assert.deepEqual(unknown, []);
  });

  it(`ranks an expected skill in the top three for ${MIN_TOP_THREE} tasks`, () => {
    const misses = CASES.filter(
      (c) =>
        !rankSkills(documents, c.task, 3).some((r) => c.expect.includes(r.name)),
    ).map((c) => c.task);
    assert.ok(
      CASES.length - misses.length >= MIN_TOP_THREE,
      `misses: ${misses.join("; ")}`,
    );
  });
});
