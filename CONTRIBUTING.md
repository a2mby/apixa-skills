# Contributing

Issues and pull requests: https://github.com/a2mby/apixa-skills

Change the skill under `skills/` and the matching section of `compatibility.json` in the same pull request when an export or entry point changes. Update `docs/providers.md` and `providers.json` together when an install path changes.

Run `npm test` before opening a pull request. It needs network access and Node.js 22.20 or newer.

A new Apixa release follows [maintenance.md](docs/maintenance.md). Do not add that version to `testedApixaVersions` until the fixtures pass against it.

This collection stays provider-neutral. Add a duplicate skill tree only when an agent rejects the shared `SKILL.md` format, and generate that tree from `skills/` in a tested step.
