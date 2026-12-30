// @ts-check
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { ConflictManager } from "../../dist/adapters/conflict-manager.js";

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
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sauron-up-"));
  try {
    body(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

/** A project as an older Sauron left it: old skill IDs and old tracked skill folders. */
/** @param {string} dir */
function oldProject(dir) {
  run(dir, ["init", "--yes", "--runtimes=claude", "--skills=none"]);
  const config = path.join(dir, "sauron.config.yaml");
  fs.writeFileSync(
    config,
    fs
      .readFileSync(config, "utf8")
      .replace(
        /^skills:.*$/m,
        "skills:\n  - workflow/lean-code\n  - quality/write-a-test",
      ),
  );
  const manager = new ConflictManager(dir);
  manager.safeWrite(
    ".agents/skills/lean-code/SKILL.md",
    "old skill\n",
    "agents-md",
    false,
    { raw: true },
  );
  manager.safeWrite(
    ".agents/skills/write-a-test/SKILL.md",
    "old test skill\n",
    "agents-md",
    false,
    { raw: true },
  );
  fs.mkdirSync(path.join(dir, ".agents/skills/llm-wiki"), { recursive: true });
  fs.writeFileSync(
    path.join(dir, ".agents/skills/llm-wiki/SKILL.md"),
    "mine\n",
  );
  return config;
}

describe("sauron upgrade for an older project", () => {
  it("rewrites old skill IDs, backs up, and leaves a config that syncs", () =>
    sandbox((dir) => {
      const config = oldProject(dir);
      const out = run(dir, ["upgrade"]);
      assert.match(out, /workflow\/lean-code is now workflow\/write-less-code/);
      const text = fs.readFileSync(config, "utf8");
      assert.match(text, /workflow\/write-less-code/);
      assert.match(text, /quality\/write-tests/);
      assert.ok(
        fs.readdirSync(path.join(dir, ".sauron/upgrade-reports")).length > 0,
      );
      run(dir, ["sync"]);
      assert.ok(
        fs.existsSync(
          path.join(dir, ".agents/skills/write-less-code/SKILL.md"),
        ),
      );
    }));

  it("a dry run changes no file", () =>
    sandbox((dir) => {
      const config = oldProject(dir);
      const before = fs.readFileSync(config, "utf8");
      run(dir, ["upgrade", "--dry-run", "--prune"]);
      assert.equal(fs.readFileSync(config, "utf8"), before);
      assert.ok(
        fs.existsSync(path.join(dir, ".agents/skills/lean-code/SKILL.md")),
      );
    }));

  it("reports leftover folders, and removes only unchanged tracked ones with --prune", () =>
    sandbox((dir) => {
      oldProject(dir);
      fs.writeFileSync(
        path.join(dir, ".agents/skills/write-a-test/SKILL.md"),
        "I edited this\n",
      );
      const report = run(dir, ["upgrade"]);
      assert.match(report, /\.agents\/skills\/lean-code/);
      assert.match(
        report,
        /Kept \.agents\/skills\/write-a-test: it holds files you edited/,
      );
      assert.ok(
        fs.existsSync(path.join(dir, ".agents/skills/lean-code/SKILL.md")),
        "report only",
      );

      run(dir, ["upgrade", "--prune"]);
      assert.ok(!fs.existsSync(path.join(dir, ".agents/skills/lean-code")));
      assert.equal(
        fs.readFileSync(
          path.join(dir, ".agents/skills/write-a-test/SKILL.md"),
          "utf8",
        ),
        "I edited this\n",
      );
      assert.equal(
        fs.readFileSync(
          path.join(dir, ".agents/skills/llm-wiki/SKILL.md"),
          "utf8",
        ),
        "mine\n",
      );
      const backups = fs.readdirSync(path.join(dir, ".sauron/backups"));
      assert.ok(
        backups.some(
          (name) => name.includes("lean-code") || name.includes("SKILL"),
        ),
      );
    }));

  it("points out old guide text and old context folders without moving anything", () =>
    sandbox((dir) => {
      run(dir, ["init", "--yes", "--runtimes=claude", "--skills=none"]);
      fs.writeFileSync(
        path.join(dir, "AGENTS.md"),
        "# AGENTS.md\n\n> Governed by Sauron v1.0.0. Shared.\n",
      );
      fs.mkdirSync(path.join(dir, "context/core-domains"), { recursive: true });
      fs.writeFileSync(
        path.join(dir, "context/core-domains/product-requirements.md"),
        "mine\n",
      );
      fs.mkdirSync(path.join(dir, "projects/app/context"), { recursive: true });
      const out = run(dir, ["upgrade"]);
      assert.match(out, /AGENTS\.md still holds text an older Sauron wrote/);
      assert.match(out, /Found context\/core-domains/);
      assert.match(out, /Found projects\/app\/context/);
      assert.ok(
        fs.existsSync(
          path.join(dir, "context/core-domains/product-requirements.md"),
        ),
      );
    }));

  it("stops before writing when a skill ID is unknown", () =>
    sandbox((dir) => {
      const config = oldProject(dir);
      fs.appendFileSync(config, "");
      fs.writeFileSync(
        config,
        fs
          .readFileSync(config, "utf8")
          .replace(
            "  - workflow/lean-code",
            "  - workflow/lean-code\n  - custom/nothing",
          ),
      );
      const before = fs.readFileSync(config, "utf8");
      assert.throws(
        () => run(dir, ["upgrade"]),
        /Unknown skill IDs: custom\/nothing/,
      );
      assert.equal(fs.readFileSync(config, "utf8"), before);
    }));
});

describe("sauron upgrade finds documents with old skill paths", () => {
  it("lists them, skips folders that still exist, and changes nothing", () =>
    sandbox((dir) => {
      run(dir, ["init", "--yes", "--runtimes=claude", "--skills=none"]);
      fs.mkdirSync(path.join(dir, ".agents/skills/llm-wiki"), { recursive: true });
      fs.writeFileSync(path.join(dir, ".agents/skills/llm-wiki/SKILL.md"), "mine\n");
      fs.mkdirSync(path.join(dir, "docs"), { recursive: true });
      const doc = path.join(dir, "docs/plan.md");
      const text =
        "Use .agents/skills/lean-code/SKILL.md and .agents/skills/lean-code/references.\nAlso .agents/skills/llm-wiki/SKILL.md.\n";
      fs.writeFileSync(doc, text);
      const out = run(dir, ["upgrade"]);
      assert.match(out, /1 document\(s\) still name a skill by its old path/);
      assert.match(out, /docs\/plan\.md \(2\)/);
      assert.equal(fs.readFileSync(doc, "utf8"), text);
    }));
});
