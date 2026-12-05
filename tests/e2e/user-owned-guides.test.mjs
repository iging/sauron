// @ts-check
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { ConflictManager } from "../../dist/adapters/conflict-manager.js";
import { OWNED_GUIDE_PATHS } from "../../dist/adapters/owned-guides.js";

const CLI = path.resolve("bin/sauron.mjs");
const OWNER_NOTE = /For the project owner|file is yours|Add the stack/;
const GUIDES = ["AGENTS.md", "CLAUDE.md", "GEMINI.md"];
const START = "<!-- sauron:start (managed by Sauron; edit outside this block) -->";
const END = "<!-- sauron:end -->";

/** @param {(dir: string) => void} body */
function sandbox(body) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sauron-guides-"));
  try {
    body(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

/** @param {string} dir */
function init(dir) {
  execFileSync(
    process.execPath,
    [CLI, "init", "--yes", "--runtimes=claude,gemini", "--skills=none"],
    { cwd: dir, stdio: "pipe" },
  );
}

describe("User-owned instruction files", () => {
  it("writes every runtime instruction file without markers or built-in rules", () =>
    sandbox((dir) => {
      execFileSync(process.execPath, [CLI, "init", "--yes", "--runtimes=all", "--skills=none"], {
        cwd: dir,
        stdio: "pipe",
      });
      // This one exists only when the project supplies rules.
      const optional = ".github/instructions/sauron.instructions.md";
      assert.ok(!fs.existsSync(path.join(dir, optional)));
      for (const name of OWNED_GUIDE_PATHS.filter((p) => p !== optional)) {
        const text = fs.readFileSync(path.join(dir, name), "utf8");
        assert.doesNotMatch(text, /sauron:(start|end)/, name);
        assert.doesNotMatch(text, /Red-Green|Zero emojis|AP-17|Managed by Sauron/, name);
        assert.match(text, /sauron/i, name);
      }
      const cursor = path.join(dir, ".cursor/rules/sauron.mdc");
      assert.match(fs.readFileSync(cursor, "utf8"), /^---\n/);
      fs.appendFileSync(cursor, "\nMY NOTE\n");
      const before = fs.readFileSync(cursor, "utf8");
      execFileSync(process.execPath, [CLI, "init", "--yes"], { cwd: dir, stdio: "pipe" });
      assert.equal(fs.readFileSync(cursor, "utf8"), before);
    }));

  it("leaves no empty instruction file when subagents and caveman are off", () =>
    sandbox((dir) => {
      execFileSync(
        process.execPath,
        [CLI, "init", "--yes", "--runtimes=all", "--skills=none", "--agents=none", "--caveman=off", "--no-commands"],
        { cwd: dir, stdio: "pipe" },
      );
      for (const name of OWNED_GUIDE_PATHS) {
        const file = path.join(dir, name);
        if (!fs.existsSync(file)) continue;
        const body = fs
          .readFileSync(file, "utf8")
          .replace(/^---\n[\s\S]*?\n---\n/, "")
          .replace(/<!--[\s\S]*?-->/g, "")
          .split("\n")
          .filter((line) => line.trim() !== "" && !line.startsWith("#"));
        assert.ok(body.length > 0, `${name} has no content line`);
      }
    }));

  it("keeps notes for the owner inside HTML comments", () =>
    sandbox((dir) => {
      init(dir);
      for (const name of GUIDES) {
        const text = fs.readFileSync(path.join(dir, name), "utf8");
        assert.match(text, OWNER_NOTE, name);
        assert.doesNotMatch(text.replace(/<!--[\s\S]*?-->/g, ""), OWNER_NOTE, name);
      }
    }));

  it("updates an unchanged file that an older version wrote whole", () =>
    sandbox((dir) => {
      new ConflictManager(dir).safeWrite("AGENTS.md", "old sauron text", "agents-md");
      init(dir);
      const text = fs.readFileSync(path.join(dir, "AGENTS.md"), "utf8");
      assert.doesNotMatch(text, /sauron:(start|end)|old sauron text/);
    }));

  it("hands over an older appended block and keeps the user lines", () =>
    sandbox((dir) => {
      const file = path.join(dir, "AGENTS.md");
      fs.writeFileSync(file, "# Mine\n");
      new ConflictManager(dir).safeWrite("AGENTS.md", "old sauron text", "agents-md");
      init(dir);
      const next = fs.readFileSync(file, "utf8");
      assert.match(next, /# Mine[\s\S]*old sauron text/);
      assert.doesNotMatch(next, /sauron:(start|end)/);
      const manifest = fs.readFileSync(path.join(dir, ".sauron/manifest.json"), "utf8");
      assert.ok(
        !JSON.parse(manifest).managedFiles.some(
          (/** @type {{ path: string }} */ f) => f.path === "AGENTS.md",
        ),
      );
      init(dir);
      assert.equal(fs.readFileSync(file, "utf8"), next);
    }));

  it("writes guides without markers and lists only real commands", () =>
    sandbox((dir) => {
      fs.writeFileSync(
        path.join(dir, "package.json"),
        JSON.stringify({ scripts: { build: "tsc" } }),
      );
      init(dir);
      for (const name of GUIDES) {
        assert.doesNotMatch(
          fs.readFileSync(path.join(dir, name), "utf8"),
          /sauron:(start|end)/,
          name,
        );
      }
      const agents = fs.readFileSync(path.join(dir, "AGENTS.md"), "utf8");
      assert.match(agents, /npm run build/);
      assert.doesNotMatch(agents, /npm run test|npm test|Red-Green|Zero emojis/);
      assert.match(
        fs.readFileSync(path.join(dir, "CLAUDE.md"), "utf8"),
        /^@AGENTS\.md$/m,
      );
    }));

  it("keeps edited and existing guides byte for byte", () =>
    sandbox((dir) => {
      fs.writeFileSync(path.join(dir, "CLAUDE.md"), "# Mine\n");
      init(dir);
      fs.appendFileSync(path.join(dir, "AGENTS.md"), "\nMY NOTE\n");
      const before = GUIDES.map((n) => fs.readFileSync(path.join(dir, n), "utf8"));
      init(dir);
      assert.deepEqual(
        GUIDES.map((n) => fs.readFileSync(path.join(dir, n), "utf8")),
        before,
      );
      assert.equal(before[1], "# Mine\n");
    }));

  it("removes only the marker lines from an older guide and backs it up", () =>
    sandbox((dir) => {
      const old = ["# Mine", START, "old text", END, "after", ""].join("\n");
      fs.writeFileSync(path.join(dir, "AGENTS.md"), old);
      init(dir);
      const next = ["# Mine", "old text", "after", ""].join("\n");
      assert.equal(fs.readFileSync(path.join(dir, "AGENTS.md"), "utf8"), next);
      assert.ok(fs.readdirSync(path.join(dir, ".sauron/backups")).length > 0);
      init(dir);
      assert.equal(fs.readFileSync(path.join(dir, "AGENTS.md"), "utf8"), next);
    }));
});
