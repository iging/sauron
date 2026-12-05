// @ts-check
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { listDepartments, listSkills } from "../../dist/adapters/installer.js";
import { loadSkillCatalog } from "../../dist/adapters/skill-finder.js";

const ROOT = path.resolve(".");

describe("Skill catalog identity", () => {
  const { documents } = loadSkillCatalog("skills", ".");
  const folder = (/** @type {string} */ file) =>
    path.posix.basename(path.posix.dirname(file)).replace(/^\d\d-/, "");

  it("names every skill after its folder", () => {
    const wrong = documents.filter((d) => d.name !== folder(d.path));
    assert.deepEqual(wrong.map((d) => `${d.path}: ${d.name}`), []);
  });

  it("uses the skill name as its slash command", () => {
    const wrong = documents.filter(
      (d) => d.triggerCommand !== "" && d.triggerCommand !== `/${d.name}`,
    );
    assert.deepEqual(wrong.map((d) => `${d.path}: ${d.triggerCommand}`), []);
  });

  it("declares the department that holds the folder", () => {
    const wrong = documents.filter((d) => d.department !== d.path.split("/")[1]);
    assert.deepEqual(wrong.map((d) => `${d.path}: ${d.department}`), []);
  });

  it("keeps installable names unique", () => {
    const names = listSkills(ROOT, listDepartments(ROOT)).map((s) => s.name);
    assert.deepEqual(names.filter((n, i) => names.indexOf(n) !== i), []);
  });

  it("keeps descriptions within 1024 characters", () => {
    const long = documents.filter((d) => d.description.length > 1024);
    assert.deepEqual(long.map((d) => d.path), []);
  });

  it("lists every department in the config schema", () => {
    const schema = JSON.parse(
      fs.readFileSync("config/schema/sauron.schema.json", "utf8"),
    );
    const allowed = Object.keys(schema.properties.departments.properties);
    assert.deepEqual(
      listDepartments(ROOT).filter((d) => !allowed.includes(d)),
      [],
    );
  });
});
