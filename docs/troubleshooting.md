# Troubleshooting

## The agent does not see the skill

Confirm the folder name matches `name` inside `SKILL.md`, and that `references/` was copied with it. Project skills apply to that project. A global install (`-g`) applies everywhere. Restart the agent session after copying files by hand.

`npx skills add a2mby/apixa-skills --list` prints the skills this repository publishes. `npx skills list` prints what is installed in the current project.

## `npx skills` fails immediately

The skills CLI requires Node.js 22.20 or newer. `node -v` shows the version on your `PATH`.

## Hooks lose their types

`apixa/react` needs `@tanstack/react-query` `^5.90.1` installed in the application. Until it resolves, the hook result is typed `ApixaMissingPeer_Install_tanstack_react_query`. `skipLibCheck: true` hides TypeScript's missing-module message inside `node_modules` and does not fix the hook types.

## A React or Zod import fails at runtime

Those peers are optional. `npm install apixa` does not install them. Add `@tanstack/react-query` for `apixa/react`, and `zod@^4` for `apixa/validation`.

## The upgrade still imports a v2 mock client

`defineMockApi` is not exported from `apixa@3.0.0`. Follow `apixa-upgrade`. The replacement is `defineApi` with `mock` on the resource.

## Tests in this repository

`npm test` needs a network connection. It installs `apixa@3.0.0` and runs the skills CLI. `apixa@<latest>` other than a version listed in `compatibility.json` fails the contract test on purpose. See [maintenance.md](maintenance.md).
