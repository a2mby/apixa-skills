# Apixa skills

Agent skills for integrating the published [`apixa`](https://www.npmjs.com/package/apixa) package into an existing application.

Skills collection `0.1.0`. Reviewed consumer contract: `apixa@3.0.0`.

This repository is the skill source. It is not an npm package and it does not ship the SDK.

## Install

From the application you want Apixa in:

```bash
npx skills add a2mby/apixa-skills
```

Install both skills without a prompt, for one agent:

```bash
npx skills add a2mby/apixa-skills --skill apixa-integration --skill apixa-upgrade -a claude-code -y
```

The installer is the [skills CLI](https://github.com/vercel-labs/skills). It requires Node.js 22.20 or newer. Paths, other agents, and a manual copy are in [docs/installation.md](docs/installation.md).

## Use

- **apixa-integration** — the app does not use Apixa yet. Ask to integrate Apixa. The agent inspects the project and the backend contract, then adds only the capabilities that project needs.
- **apixa-upgrade** — the app already depends on `apixa`. Ask to upgrade it. The agent reads the lockfile and the migration guide before editing.

Prompts and the five sample apps are in [docs/examples.md](docs/examples.md).

## Compatibility

`apixa@3.0.0` is the reviewed target. A newer Apixa release is not covered until [docs/maintenance.md](docs/maintenance.md) has been followed and `compatibility.json` lists that version.

| Need | Requirement |
| --- | --- |
| Any install | Node.js >=22, TypeScript >=5.5 |
| `apixa/react` | React 18 or 19, `@tanstack/react-query` ^5.90.1 |
| `apixa/validation` | Zod ^4 |
| Core, mocking | no extra packages |

React, TanStack Query, and Zod are optional peers. A Core-only app does not install them.

## Layout

```text
skills/apixa-integration/   canonical skill
skills/apixa-upgrade/       canonical skill
docs/                       install, providers, maintenance
fixtures/                   consumer apps that compile against apixa@3.0.0
compatibility.json          versions and public exports the skills teach
```

Provider directories are created on install. This repo does not keep a second copy of either skill.

## Verify

```bash
npm test
```

Node.js >=22.20. The suite checks skill metadata, installs the published package, compiles the fixtures, and runs the skills CLI discovery list.

## License

MIT. See [LICENSE](LICENSE).
