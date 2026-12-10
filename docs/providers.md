# Providers

Canonical skills live in `skills/`. The skills CLI copies them into the directories below. Paths were taken from the skills CLI agent table on 2026-12-10: https://github.com/vercel-labs/skills/blob/main/docs/agents.md

| Agent | `--agent` | Project install | User install (`-g`) | Docs |
| --- | --- | --- | --- | --- |
| Claude Code | `claude-code` | `.claude/skills/` | `~/.claude/skills/` | https://code.claude.com/docs/en/skills |
| Codex | `codex` | `.agents/skills/` | `~/.agents/skills/` | https://developers.openai.com/codex/skills |
| Cursor | `cursor` | `.agents/skills/` | `~/.cursor/skills/` | https://cursor.com/docs/context/skills |
| Gemini CLI | `gemini-cli` | `.agents/skills/` | `~/.gemini/skills/` | https://geminicli.com/docs/cli/skills/ |
| OpenCode | `opencode` | `.agents/skills/` | `~/.config/opencode/skills/` | https://opencode.ai/docs/skills |

Cursor also discovers project skills in `.cursor/skills/` (Cursor's skill directory, in addition to the CLI project path `.agents/skills/`).

Codex, Cursor, Gemini CLI, and OpenCode share `.agents/skills/` for a project install. One copy there is enough for those four. Claude Code uses `.claude/skills/`. Installing with `-a claude-code` and `-a codex` produces both directories. The CLI links or copies from the shared tree. This repository does not store either copy.

The same CLI lists many more agents. Run `npx skills add --help` for the current set. A row above is included because that agent's documented skill directory was checked against the CLI table and, in `tests/installer.test.mjs`, a local install writes `SKILL.md` into the project path.

Basic Agent Skills (`name`, `description`, markdown body, `references/`) are the features these skills use. They do not set `allowed-tools`, `context: fork`, or hooks, which some agents ignore.

## What was executed

`tests/installer.test.mjs` runs `npx skills add <this repo> --list` and a project install with `--agent` for the five rows. Gemini CLI's own binary was not on the verification machine, so `gemini skills list` was not run. Placement into `.agents/skills/` is the check for that agent. Claude Code, Codex, Cursor, and OpenCode are installed as product CLIs on the maintainer machine. Their skill directories are the ones the installer writes. None of those products need a forked `SKILL.md`.
