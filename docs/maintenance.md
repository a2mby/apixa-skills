# Maintenance

The skills collection is versioned on its own. `0.1.0` is the first release and it records `apixa@3.0.0`. A new Apixa version on npm does not become a supported target by itself.

## When Apixa publishes a release

1. Read `npm view apixa@<version>` and confirm the tarball exists.
2. Read that version's changelog and any migration guide in the Apixa repository. Record the commit you read.
3. Diff the public entry points and the export names in `compatibility.json` against the published package. `npm test` already fails when `latest` is absent from `testedApixaVersions`, and when a listed export is missing from the tested version.
4. Update `skills/*/references` only for behavior that changed. Leave examples that still compile.
5. Point fixture `package.json` files at the version you are approving and re-run `npm test`.
6. Add the version to `testedApixaVersions`. Set `releaseCommit`, `inspectedCommit`, and `migrationGuideRevision`.
7. Bump `skillsVersion` in `compatibility.json` and `package.json`. A breaking change in the skill instructions is a minor bump while this collection is `0.x`, and a major bump once it is `1.0.0`. Record the bump in `CHANGELOG.md`.

A release with no migration guide and a changed export is unsupported. The upgrade skill tells the agent to stop rather than guess.

## What stays reviewed for 3.0.0

- Curated `apixa` exports in `tests/facade/curated-root-exports.json` of the SDK, copied into `compatibility.json`
- Subpaths in the root `package.json` `exports` map
- Peers: React `^18 || ^19`, `@tanstack/react-query` `^5.90.1`, Zod `^4`, all optional
- Node.js `>=22`, TypeScript `>=5.5`
- Migration guide `docs/guides/migrations/v2-to-v3.md` at `inspectedCommit`

## Review checklist

- Integration references import only entries and names listed in `compatibility.json`
- Upgrade references still show removed v2 APIs as removed
- Fixtures compile against the published tarball
- `npx skills add --list` still prints `apixa-integration` and `apixa-upgrade`
- Provider paths in `docs/providers.md` still match `providers.json`, and that file still matches the skills CLI agent table when the CLI changes its directories
