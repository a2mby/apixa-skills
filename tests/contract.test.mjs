import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("the published package matches the reviewed contract", { timeout: 180_000 }, async () => {
  const manifest = JSON.parse(await readFile(path.join(root, "compatibility.json"), "utf8"));
  const latest = spawnSync("npm", ["view", "apixa", "version"], { encoding: "utf8" });
  assert.equal(latest.status, 0, latest.stderr);
  const latestVersion = latest.stdout.trim();
  assert.ok(
    manifest.testedApixaVersions.includes(latestVersion),
    `apixa@${latestVersion} is the npm latest release and is not listed in compatibility.json testedApixaVersions. Read its changelog and migration guide before treating these skills as compatible.`,
  );

  for (const version of manifest.testedApixaVersions) {
    const viewed = spawnSync("npm", ["view", `apixa@${version}`, "version"], { encoding: "utf8" });
    assert.equal(viewed.status, 0, viewed.stderr);
    assert.equal(viewed.stdout.trim(), version);
  }

  const dir = await mkdtemp(path.join(tmpdir(), "apixa-skills-contract-"));
  try {
    await writeFile(
      path.join(dir, "package.json"),
      JSON.stringify({
        private: true,
        type: "module",
        dependencies: {
          apixa: "3.0.0",
          "@tanstack/react-query": "5.90.21",
          react: "19.1.1",
          zod: "4.6.7",
        },
      }),
    );
    await writeFile(
      path.join(dir, "check.mjs"),
      `import { readFile } from "node:fs/promises";
const manifest = JSON.parse(await readFile(${JSON.stringify(path.join(root, "compatibility.json"))}, "utf8"));
for (const [entry, names] of Object.entries(manifest.entries)) {
  const mod = await import(entry);
  for (const name of names) {
    if (!(name in mod)) {
      console.error(entry + " does not export " + name);
      process.exit(1);
    }
  }
  console.log(entry);
}
`,
    );
    const install = spawnSync("npm", ["install", "--ignore-scripts"], {
      cwd: dir,
      encoding: "utf8",
      timeout: 120_000,
    });
    assert.equal(install.status, 0, install.stderr || install.stdout);
    const check = spawnSync("node", ["check.mjs"], { cwd: dir, encoding: "utf8" });
    assert.equal(check.status, 0, `${check.stdout}\n${check.stderr}`);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
