---
name: apixa-upgrade
description: Migrates an existing Apixa integration to a published target version. Reads the lockfile, changelog, and migration guide, then updates only the call sites that breaking changes require. Use when the user asks to upgrade, migrate, or bump Apixa, move from v2 to v3, replace a removed mock-client API, or fix an integration after an Apixa major release.
license: MIT
compatibility: Requires Node.js >=22 and TypeScript >=5.5. The reviewed target is apixa@3.0.0, including upgrades from apixa@2.0.0 and the 3.0.0 release candidates.
metadata:
  author: a2mby
  version: "0.1.0"
  apixa: "3.0.0"
---

# Upgrade Apixa

Move an application that already imports `apixa` onto a published target version. Change call sites that the target's migration guide breaks. Leave working code, custom operations, and unrelated dependencies in place.

## 1. Read the installed version

Completion: you know the version the lockfile resolves, not only the range in `package.json`.

Open `package.json` and the lockfile (`package-lock.json`, `pnpm-lock.yaml`, `yarn.lock`, or `bun.lock`). Record the resolved `apixa` version. Record whether the app imports `apixa/react`, `apixa/mocking`, or `apixa/validation`.

## 2. Name the target

Completion: the target version is published on npm, or you have stopped because it is not.

The user names the target. When they say "latest" or "stable", use the `latest` dist-tag. Confirm with `npm view apixa@<version> version`. A missing version stops the upgrade.

This skill's reviewed target is `3.0.0`. For any other version, read that version's changelog and migration guide from the Apixa repository before editing. When those documents do not exist, stop after the migration plan and say the target has no reviewed contract.

## 3. Read the migration contract

Completion: a written list of breaking changes that this repository actually hits.

For a move onto `3.0.0` from `2.0.0` or from `3.0.0-rc.0` / `3.0.0-rc.1`, follow [references/v2-to-v3.md](references/v2-to-v3.md). Search the app for the removed symbols and call shapes in that file. A symbol the app does not use needs no rewrite.

A major upgrade gets that breaking-change list into the plan before you edit signatures, middleware, or mock setup.

## 4. Plan

Completion: the plan lists files to change, files to leave, and peer bumps required by the target.

- Stay inside Apixa call sites, their tests, and examples that import `apixa`.
- Keep custom operations that still match the backend. Re-home a removed built-in as a custom operation only when the app calls it.
- Bump `react`, `@tanstack/react-query`, or `zod` only when the installed version is outside the target's peer range and the app imports the entry that needs it.
- Add no new framework, cache, or package layout.

## 5. Implement

Completion: the planned call sites compile against the target version.

Install the target with the project's package manager, pinning the version you verified. Apply the breaking changes from the reference. Keep the app's auth, routing, and data layer.

## 6. Verify

Completion: typecheck and the relevant tests have been run. Failures are listed, and the upgrade is not described as done while they fail.

Run the project's typecheck and the tests that cover the touched API modules. Fix failures that come from the migration. Stop and report failures that come from an unrelated bug or a missing backend fact.

## Report

- Previous resolved version and target version
- Breaking changes that applied to this repo
- Breaking changes that did not apply
- Files changed
- Commands run and their results
- Remaining risk, including tests you could not run
