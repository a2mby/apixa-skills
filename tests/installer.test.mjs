import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function run(args, cwd) {
  return spawnSync("npx", ["--yes", "skills", ...args], {
    cwd,
    encoding: "utf8",
    timeout: 180_000,
    env: { ...process.env, DISABLE_TELEMETRY: "1", DO_NOT_TRACK: "1" },
  });
}

test("the skills CLI discovers and installs both skills", { timeout: 240_000 }, async () => {
  const listed = run(["add", root, "--list"], root);
  assert.equal(listed.status, 0, listed.stderr || listed.stdout);
  assert.match(listed.stdout, /apixa-integration/);
  assert.match(listed.stdout, /apixa-upgrade/);

  const dir = await mkdtemp(path.join(tmpdir(), "apixa-skills-install-"));
  try {
    const installed = run(
      [
        "add",
        root,
        "--skill",
        "apixa-integration",
        "--skill",
        "apixa-upgrade",
        "-a",
        "claude-code",
        "-a",
        "codex",
        "-a",
        "cursor",
        "-a",
        "gemini-cli",
        "-a",
        "opencode",
        "-y",
        "--copy",
      ],
      dir,
    );
    assert.equal(installed.status, 0, installed.stderr || installed.stdout);
    for (const skill of ["apixa-integration", "apixa-upgrade"]) {
      for (const location of [
        path.join(dir, ".claude/skills", skill, "SKILL.md"),
        path.join(dir, ".agents/skills", skill, "SKILL.md"),
      ]) {
        const seen = spawnSync("test", ["-f", location], { encoding: "utf8" });
        assert.equal(seen.status, 0, `missing ${location}\n${installed.stdout}\n${installed.stderr}`);
      }
    }
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
