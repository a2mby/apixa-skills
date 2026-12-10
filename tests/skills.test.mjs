import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.name === "node_modules" || entry.name === ".git" || entry.name === "dist") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else files.push(full);
  }
  return files;
}

function unquote(value) {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function frontmatter(markdown, file) {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  assert.ok(match, `${file} is missing frontmatter`);
  const data = {};
  let section = null;
  for (const line of match[1].split("\n")) {
    const nested = line.match(/^  ([A-Za-z0-9_-]+):\s*(.*)$/);
    if (nested && section) {
      if (typeof data[section] !== "object" || data[section] === null) data[section] = {};
      data[section][nested[1]] = unquote(nested[2]);
      continue;
    }
    const top = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!top) continue;
    section = top[1];
    data[section] = top[2] === "" ? {} : unquote(top[2]);
  }
  return data;
}

function fences(markdown) {
  const found = [];
  const re = /```([^\n]*)\n([\s\S]*?)```/g;
  for (const match of markdown.matchAll(re)) {
    found.push({ info: match[1].trim(), body: match[2] });
  }
  return found;
}

function importedNames(clause) {
  const brace = clause.match(/\{([\s\S]*)\}/);
  if (!brace) return [];
  return brace[1]
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .filter((part) => !part.startsWith("type "))
    .map((part) => part.split(/\s+as\s+/)[0].trim());
}

test("skills use the Agent Skills frontmatter contract", async () => {
  const skillDirs = await readdir(path.join(root, "skills"), { withFileTypes: true });
  const names = skillDirs.filter((entry) => entry.isDirectory()).map((entry) => entry.name);
  assert.deepEqual(names.sort(), ["apixa-integration", "apixa-upgrade"]);

  for (const name of names) {
    const file = path.join(root, "skills", name, "SKILL.md");
    const markdown = await readFile(file, "utf8");
    const meta = frontmatter(markdown, file);
    assert.equal(meta.name, name);
    assert.match(meta.name, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(meta.name.length <= 64);
    assert.equal(typeof meta.description, "string");
    assert.ok(meta.description.length >= 1 && meta.description.length <= 1024);
    assert.match(meta.description, /Use when/);
    assert.equal(meta.license, "MIT");
    assert.equal(typeof meta.compatibility, "string");
    assert.ok(meta.compatibility.length <= 500);
    assert.equal(typeof meta.metadata, "object");
    assert.equal(meta.metadata.author, "a2mby");
    assert.equal(meta.metadata.version, "0.1.0");
    assert.equal(meta.metadata.apixa, "3.0.0");
    assert.ok(markdown.split("\n").length <= 500, `${name} SKILL.md exceeds 500 lines`);

    const referenceDir = path.join(root, "skills", name, "references");
    const references = (await readdir(referenceDir)).filter((item) => item.endsWith(".md"));
    assert.ok(references.length > 0);
    for (const reference of references) {
      assert.match(markdown, new RegExp(reference.replace(".", "\\.")));
    }
  }
});

test("the only SKILL.md files are the canonical skills", async () => {
  const files = await walk(root);
  const skills = files.filter((file) => path.basename(file) === "SKILL.md");
  assert.deepEqual(
    skills.map((file) => path.relative(root, file)).sort(),
    ["skills/apixa-integration/SKILL.md", "skills/apixa-upgrade/SKILL.md"],
  );
});

test("relative links resolve and taught imports exist on the manifest", async () => {
  const manifest = JSON.parse(await readFile(path.join(root, "compatibility.json"), "utf8"));
  const files = (await walk(root)).filter((file) => file.endsWith(".md"));

  for (const file of files) {
    const markdown = await readFile(file, "utf8");
    for (const match of markdown.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
      const target = match[1].split(/\s+/)[0];
      if (target.startsWith("http://") || target.startsWith("https://") || target.startsWith("#") || target.startsWith("mailto:")) {
        continue;
      }
      const filePath = target.split("#")[0];
      if (!filePath) continue;
      const absolute = path.resolve(path.dirname(file), filePath);
      await readFile(absolute);
    }
  }

  const skillFiles = files.filter((file) => file.includes(`${path.sep}skills${path.sep}`));
  for (const file of skillFiles) {
    const markdown = await readFile(file, "utf8");
    const upgrade = file.includes(`${path.sep}apixa-upgrade${path.sep}`);
    for (const fence of fences(markdown)) {
      if (!["ts", "tsx"].includes(fence.info.split(/\s+/)[0])) continue;
      if (!upgrade) {
        assert.doesNotMatch(fence.body, /\.(getBySlug|upsert|search|bulkCreate|bulkDelete|defineMockApi)\s*\(/);
        assert.doesNotMatch(fence.body, /from\s+["'](?:apixa\/(?:vue|angular|tanstack-query)|@apixa\/)/);
      }
      for (const match of fence.body.matchAll(
        /import\s+(type\s+)?([\s\S]*?)\s+from\s+["'](apixa(?:\/[^"']+)?)["']/g,
      )) {
        const typeOnly = Boolean(match[1]);
        const specifier = match[3];
        assert.ok(Object.hasOwn(manifest.entries, specifier), `${file} imports unknown ${specifier}`);
        if (typeOnly) continue;
        for (const name of importedNames(match[2])) {
          const allowed = manifest.entries[specifier].includes(name);
          const removedMock =
            upgrade && specifier === "apixa/mocking" && name === "defineMockApi";
          assert.ok(allowed || removedMock, `${file} imports ${name} from ${specifier}`);
        }
      }
      for (const match of fence.body.matchAll(/import\s+["'](apixa(?:\/[^"']+)?)["']/g)) {
        assert.ok(Object.hasOwn(manifest.entries, match[1]), `${file} imports unknown ${match[1]}`);
      }
    }
  }
});

test("integration docs name the unpublished surface and upgrade docs name the removal", async () => {
  const contract = await readFile(
    path.join(root, "skills/apixa-integration/references/contract.md"),
    "utf8",
  );
  assert.match(contract, /Vue and Angular subpaths are not published/);
  assert.match(contract, /apixa@3\.0\.0/);
  const upgrade = await readFile(
    path.join(root, "skills/apixa-upgrade/references/v2-to-v3.md"),
    "utf8",
  );
  assert.match(upgrade, /defineMockApi/);
  assert.match(upgrade, /removed/i);
  assert.match(upgrade, /getBySlug/);
});

test("install docs and the provider matrix stay in sync", async () => {
  const providers = JSON.parse(await readFile(path.join(root, "providers.json"), "utf8"));
  const providerDoc = await readFile(path.join(root, "docs/providers.md"), "utf8");
  const installDoc = await readFile(path.join(root, "docs/installation.md"), "utf8");
  const readme = await readFile(path.join(root, "README.md"), "utf8");
  assert.match(installDoc, /npx skills add a2mby\/apixa-skills/);
  assert.match(readme, /npx skills add a2mby\/apixa-skills/);
  assert.match(installDoc, new RegExp(providers.installer.select.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  for (const agent of providers.agents) {
    assert.match(providerDoc, new RegExp(`\\| ${agent.name} \\|`));
    assert.ok(providerDoc.includes(agent.flag));
    assert.ok(providerDoc.includes(agent.projectPath));
    assert.ok(providerDoc.includes(agent.globalPath));
    assert.ok(providerDoc.includes(agent.docs));
  }
  const manifest = JSON.parse(await readFile(path.join(root, "compatibility.json"), "utf8"));
  assert.equal(manifest.skillsVersion, "0.1.0");
  assert.deepEqual(manifest.testedApixaVersions, ["3.0.0"]);
  assert.ok(manifest.notPublished.includes("apixa/vue"));
  assert.ok(manifest.removedInV3.includes("defineMockApi"));
});
