// @ts-check
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const suite = "skills/frontend/design-suite";
const rules = "references/foundations/anti-slop-core-rules.md";
const skills = [
  "01-foundations/build-visual-identity",
  "01-foundations/export-design-md",
  "01-foundations/prototype-ui-variants",
  "01-foundations/score-ui-design",
  "02-styles/brutalist-style",
  "02-styles/build-distinctive-ui",
  "02-styles/glass-agency-style",
  "02-styles/minimalist-style",
  "02-styles/structure-landing-page",
  "03-brand/write-moodboard-prompts",
  "05-image-to-code/build-ui-from-images",
  "05-image-to-code/write-app-screen-prompts",
  "05-image-to-code/write-web-page-prompts",
  "06-audit/build-with-old-design-v1",
  "06-audit/fix-ui-components",
  "06-audit/redesign-existing-ui"
];

const units = "references/foundations/css-units.md";
const webSkills = [
  "01-foundations/build-visual-identity",
  "01-foundations/prototype-ui-variants",
  "02-styles/brutalist-style",
  "02-styles/build-distinctive-ui",
  "02-styles/glass-agency-style",
  "02-styles/minimalist-style",
  "02-styles/structure-landing-page",
  "05-image-to-code/build-ui-from-images",
  "06-audit/build-with-old-design-v1",
  "06-audit/fix-responsive-layout",
  "06-audit/fix-ui-components",
  "06-audit/redesign-existing-ui"
];

describe("design-suite CSS units guide", () => {
  it("is loaded in Step 0 by every skill that writes web styles", () => {
    assert.ok(fs.existsSync(path.join(suite, units)));
    for (const skill of webSkills) {
      const text = fs.readFileSync(path.join(suite, skill, "SKILL.md"), "utf8");
      const step = text.slice(text.indexOf("### Step 0"), text.indexOf("### Step 1"));
      assert.ok(step.includes(`../../${units}`), skill);
      assert.ok(text.includes("checklist in `css-units.md`"), skill);
    }
    assert.ok(fs.readFileSync(path.join(suite, "SKILL.md"), "utf8").includes(units));
  });
});

describe("design-suite anti-slop core rules", () => {
  it("are loaded in Step 0 and checked by every skill that shapes a design", () => {
    for (const skill of skills) {
      const text = fs.readFileSync(path.join(suite, skill, "SKILL.md"), "utf8");
      const step = text.slice(text.indexOf("### Step 0"), text.indexOf("### Step 1"));
      assert.ok(step.includes(`../../${rules}`), skill);
      assert.ok(text.includes("Checklist in `anti-slop-core-rules.md` run"), skill);
      assert.ok(fs.existsSync(path.join(suite, skill, "../..", rules)), skill);
    }
  });

  it("point only to files that exist", () => {
    const text = fs.readFileSync(path.join(suite, rules), "utf8");
    const base = path.join(suite, path.dirname(rules));
    const paths = [...text.matchAll(/`([\w./-]+\/[\w.-]+\.md|[a-z-]+\.md)`/g)].map((m) => m[1] ?? "");
    assert.ok(paths.length > 0);
    for (const file of paths) assert.ok(fs.existsSync(path.join(base, file)), file);
  });

  it("are listed by the suite router", () => {
    assert.ok(fs.readFileSync(path.join(suite, "SKILL.md"), "utf8").includes(rules));
  });
});

describe("design-suite reference map", () => {
  const readme = fs.readFileSync(path.join(suite, "references/README.md"), "utf8");
  const required = readme.slice(readme.indexOf("## Required references"), readme.indexOf("## Extra references"));
  const extra = readme.slice(readme.indexOf("## Extra references"), readme.indexOf("## Report what was read"));
  const router = fs.readFileSync(path.join(suite, "SKILL.md"), "utf8");
  /** @param {string} dir @returns {string[]} */
  const walk = (dir) =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const full = path.posix.join(dir, entry.name);
      return entry.isDirectory() ? walk(full) : [full];
    });
  /** @param {string} text */
  const files = (text) => [...text.matchAll(/`([\w./-]+\.md)`/g)].map((match) => match[1] ?? "");
  const children = walk(suite).filter((file) => file.endsWith("/SKILL.md") && file !== `${suite}/SKILL.md`);

  it("has one row for every sub-skill, and each one is told to use it", () => {
    for (const child of children) {
      const name = path.posix.basename(path.posix.dirname(child));
      assert.equal(required.split(`\n| \`${name}\` `).length, 2, name);
      const text = fs.readFileSync(child, "utf8");
      assert.ok(text.includes("Find this skill's row in `../../references/README.md`"), name);
      assert.ok(router.includes(`/${name}/SKILL.md`), `router: ${name}`);
    }
  });

  it("points to real files and leaves no reference without a use", () => {
    const listed = new Set(files(required + extra));
    for (const file of listed) assert.ok(fs.existsSync(path.join(suite, "references", file)), file);
    const base = `${suite}/references/`;
    for (const file of walk(base.slice(0, -1)).map((name) => name.slice(base.length))) {
      if (/(^|\/)README\.md$/.test(file) || file.startsWith("styles/token-packs/")) continue;
      assert.ok(listed.has(file), `never used: ${file}`);
    }
  });

  it("uses paths that also work after install", () => {
    for (const file of [`${suite}/SKILL.md`, ...children]) {
      assert.ok(!fs.readFileSync(file, "utf8").includes("`skills/frontend/design-suite/"), file);
    }
    const linked = files(router.slice(router.indexOf("## 2. Trigger Matrix"))).filter((file) => /^(0\d-|references\/)/.test(file));
    assert.ok(linked.length > 40);
    for (const file of linked) assert.ok(fs.existsSync(path.join(suite, file)), file);
  });
});
