import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { access } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fixtures = ["vanilla", "react-vite", "nextjs", "files", "migration"];

async function exists(file) {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

test("consumer fixtures compile against published apixa", { timeout: 600_000 }, async () => {
  for (const name of fixtures) {
    const cwd = path.join(root, "fixtures", name);
    const manifest = JSON.parse(
      await (await import("node:fs/promises")).readFile(path.join(cwd, "package.json"), "utf8"),
    );
    assert.equal(manifest.dependencies.apixa, "3.0.0", `${name} must pin apixa@3.0.0`);
    const installed = await exists(path.join(cwd, "node_modules/apixa/package.json"));
    if (!installed) {
      const install = spawnSync("npm", ["install", "--ignore-scripts"], {
        cwd,
        encoding: "utf8",
        timeout: 180_000,
      });
      assert.equal(install.status, 0, `${name} install failed\n${install.stderr || install.stdout}`);
    }
    const result = spawnSync("npm", ["test"], {
      cwd,
      encoding: "utf8",
      timeout: 300_000,
    });
    assert.equal(result.status, 0, `${name} failed\n${result.stdout}\n${result.stderr}`);
  }
});
