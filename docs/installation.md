# Installation

Install into the application that will use Apixa. Node.js 22.20 or newer is required for the skills CLI (Node.js 22 or newer is required for the `apixa` package itself).

## Skills CLI

The CLI is [`skills`](https://github.com/vercel-labs/skills), documented at [docs/commands.md](https://github.com/vercel-labs/skills/blob/main/docs/commands.md). From the consumer project:

```bash
npx skills add a2mby/apixa-skills
```

That command asks which skills and agents to install. Non-interactive install of both skills:

```bash
npx skills add a2mby/apixa-skills --skill apixa-integration --skill apixa-upgrade -y
```

One agent (flags are in [providers.md](providers.md)):

```bash
npx skills add a2mby/apixa-skills --skill apixa-integration --skill apixa-upgrade -a claude-code -y
```

User-wide install adds `-g`. `--copy` copies files instead of linking them. List skills in this repo without installing:

```bash
npx skills add a2mby/apixa-skills --list
```

Pin a commit or tag once this repository has one:

```bash
npx skills add a2mby/apixa-skills@<tag> --skill apixa-integration --skill apixa-upgrade -y
```

Set `DISABLE_TELEMETRY=1` when you do not want the CLI's usage report.

## Manual copy

Clone and copy the skill directory into the agent path. Replace the destination with the project or user path from [providers.md](providers.md).

```bash
git clone https://github.com/a2mby/apixa-skills.git
mkdir -p /path/to/your-app/.claude/skills
cp -R apixa-skills/skills/apixa-integration /path/to/your-app/.claude/skills/apixa-integration
cp -R apixa-skills/skills/apixa-upgrade /path/to/your-app/.claude/skills/apixa-upgrade
```

The folder name must stay `apixa-integration` or `apixa-upgrade`, matching `name` in `SKILL.md`. Copy `SKILL.md` and `references/` together. An agent that only receives `SKILL.md` cannot open the references that file points at.

## After install

Ask the agent to integrate Apixa, or to upgrade an existing Apixa dependency. Examples are in [examples.md](examples.md).
