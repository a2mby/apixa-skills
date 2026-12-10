# Architecture

Two skills, one canonical tree, no per-agent copies.

| Skill | Job |
| --- | --- |
| `apixa-integration` | Add `apixa@3.0.0` to an existing application |
| `apixa-upgrade` | Move an existing integration onto a reviewed target |

`SKILL.md` is the procedure. `references/` is loaded when a step names a file. The Agent Skills spec asks for that split: metadata at discovery, instructions when the skill runs, references when a branch needs them.

## Why the references are grouped this way

The first draft listed eleven reference files. Several of those branches always travel together, so they share a file:

| Topic | File |
| --- | --- |
| Install, entry points, peers, what is not published | `apixa-integration/references/contract.md` |
| Resources, built-ins, query, response, pagination, retry | `apixa-integration/references/core.md` |
| Custom operations, middleware, authentication, redirects | `apixa-integration/references/operations.md` |
| Inline, provider, and named mocks | `apixa-integration/references/mocking.md` |
| Hooks, cache, mutations, infinite queries, server rendering | `apixa-integration/references/react.md` |
| Uploads, downloads, progress, presigned and resumable uploads | `apixa-integration/references/files.md` |
| Schemas and error classes | `apixa-integration/references/validation.md` |
| Typecheck, tests, and failure symptoms | `apixa-integration/references/verification.md` |
| v2 and the 3.0.0 release candidates to 3.0.0 | `apixa-upgrade/references/v2-to-v3.md` |

Authentication stays next to middleware because both are how a request gets the app's session. Server rendering stays next to the hooks because it is the same TanStack cache. Runtime support stays in the contract file because every install needs it. A future major gets its own file under `apixa-upgrade/references/` after that version's changelog and migration guide have been read. The upgrade skill stops when that file and those upstream documents are missing.

## Distribution

The skills CLI discovers `skills/<name>/SKILL.md` ([creating skills](https://github.com/vercel-labs/skills/blob/main/docs/creating-skills.md)). `npx skills add` copies or links that directory into the agent path from [providers.json](../providers.json). Generating Claude, Codex, Cursor, Gemini CLI, and OpenCode trees in this repo would fork the same instructions. `tests/skills.test.mjs` rejects a second `SKILL.md` outside `skills/`.

`compatibility.json` is the machine record: skills version, tested Apixa versions, peers, and the export names the references are allowed to import. `tests/contract.test.mjs` imports `apixa@3.0.0` from npm and checks those names. It also fails when npm `latest` is a version the file does not list.

## Fixtures

`fixtures/` holds five apps that import the published package, not the Apixa source tree. They are the patterns the references describe: a Node client with mocks, a React mutation and invalidation, a Next.js App Router prefetch, multipart upload plus blob download, and a v2 module that must fail to compile against v3. They are test inputs. An integration still starts from the consumer's backend contract.

## What this repo does not do

It does not publish to npm, vendor the SDK, or install skills inside the Apixa repository's `.agents/skills` maintenance workflows.
