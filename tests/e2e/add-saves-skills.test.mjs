// @ts-check
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { configWithAddedSkills } from "../../dist/adapters/config.js";

const CLI = path.resolve("bin/sauron.mjs");

/** @param {string} dir @param {string[]} args */
const run = (dir, args) =>
  execFileSync(process.execPath, [CLI, ...args], {
    cwd: dir,
    stdio: "pipe",
    encoding: "utf8",
  });

/** @param {(dir: string) => void} body */
function sandbox(body) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sauron-add-"));
  try {
    body(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

describe("sauron add keeps the skill in the config", () => {
  it("saves the skill so sync restores and updates it", () =>
    sandbox((dir) => {
      run(dir, ["init", "--yes", "--runtimes=claude", "--skills=none"]);
      run(dir, ["add", "workflow/write-less-code"]);

      const config = fs.readFileSync(
        path.join(dir, "sauron.config.yaml"),
        "utf8",
      );
      assert.match(config, /workflow\/write-less-code/);

      const skill = path.join(dir, ".agents/skills/write-less-code/SKILL.md");
      fs.rmSync(path.join(dir, ".agents/skills/write-less-code"), {
        recursive: true,
      });
      run(dir, ["sync"]);
      assert.ok(fs.existsSync(skill), "sync restores a skill that add saved");
    }));

  it("leaves a config that installs all skills unchanged", () => {
    const raw = 'version: "2.0.0"\nskills: all\n';
    assert.equal(configWithAddedSkills(raw, ["workflow/write-less-code"]), raw);
  });

  it("does not repeat a skill or one its department already covers", () => {
    const covered = 'version: "2.0.0"\nskills:\n  - workflow\n';
    assert.equal(
      configWithAddedSkills(covered, ["workflow/write-less-code"]),
      covered,
    );
    const listed = 'version: "2.0.0"\nskills:\n  - workflow/write-less-code\n';
    assert.equal(
      configWithAddedSkills(listed, ["workflow/write-less-code"]),
      listed,
    );
  });

  it("keeps comments and other keys when it adds one", () => {
    const raw =
      '# my notes\nversion: "2.0.0"\nskills:\n  - quality/write-tests\n';
    const next = configWithAddedSkills(raw, ["workflow/write-less-code"]);
    assert.match(next, /# my notes/);
    assert.match(next, /quality\/write-tests/);
    assert.match(next, /workflow\/write-less-code/);
  });
});
