---
name: apixa-integration
description: Integrates published apixa 3.0.0 into an existing TypeScript application. Discovers the project and its backend contract, then installs and wires only the needed capabilities. Those are typed defineApi resources, optional mocking, optional React and TanStack Query hooks, file uploads and downloads, and schema validation. Use when the user asks to integrate, install, configure, or adopt Apixa, add an Apixa client to an existing app, or connect a frontend to a backend with Apixa.
license: MIT
compatibility: Requires Node.js >=22 and TypeScript >=5.5. Targets apixa@3.0.0. React 18 or 19 and @tanstack/react-query ^5.90.1 only for apixa/react. Zod ^4 only for apixa/validation.
metadata:
  author: a2mby
  version: "0.1.0"
  apixa: "3.0.0"
---

# Integrate Apixa

Add the published `apixa` package to an application that already exists. Inspect that project and its backend contract before writing a client. Install a capability only when the plan needs it.

The consumer contract is `apixa@3.0.0`. Read [references/contract.md](references/contract.md) before the first install or import. When `package.json` or the lockfile already depends on `apixa`, stop and follow the `apixa-upgrade` skill.

## 1. Discover the project

Completion: you can name the package manager, the framework, the TypeScript setup, the existing HTTP layer, how authentication works today, and where backend paths and payload shapes are defined.

Read `package.json`, the lockfile, `tsconfig`, the framework config, current API modules, auth code, tests, and any OpenAPI, GraphQL, or backend schema in the repo. Match the project's module style, file layout, and formatter. Keep the existing architecture.

## 2. Plan

Completion: a short plan that names each Apixa capability you will add and each one you will leave out.

- Core is the client. One `defineApi` per backend, or `defineApis` when the app calls more than one.
- Mocking when tests or local development need data without that backend. Skip it when a reachable backend is the source of truth.
- `apixa/react` when the app already uses React and the user wants TanStack Query, or `@tanstack/react-query` is already a dependency. Skip it for a Core-only or non-React app.
- `apixa/validation` when the project uses Zod 4 or asks for that helper. A Standard Schema validator the project already has can go on Core `schema` without that subpath.
- File handling when the backend contract uploads or downloads files.
- Server-rendering rules when the app has Server Components or another server render.

Resource paths, methods, and payload fields come from the repo or the user. Ask for a base URL, a path, or a body shape that is not written down. Leave that resource out until it is known.

## 3. Install

Completion: the lockfile resolves `apixa@3.0.0`, and the only new packages are the peers this plan needs.

Use the project's package manager. Import paths and install commands are in [references/contract.md](references/contract.md).

## 4. Core client

Completion: the app constructs one typed client from the real entities, uses the app's existing session code for credentials, and calls it from the current data layer.

Follow [references/core.md](references/core.md). Custom operations, middleware, and authentication are in [references/operations.md](references/operations.md).

Override a built-in `path` when the backend does not use Core's default URL. A path that is not one of the 13 built-ins is a custom operation.

## 5. Mocking

Skip this step when the plan leaves mocking out.

Completion: mocked and live resources share one `defineApi` config. Records come from the backend contract or from a named dataset whose shape matches that contract. A custom operation on a mocked resource has a `mock` handler when tests call it.

Follow [references/mocking.md](references/mocking.md).

## 6. React and TanStack Query

Skip this step when the plan leaves React out.

Completion: the app has one TanStack Query cache. Hooks call the same client as the rest of the app. Each mutation has an explicit invalidation policy. Server Components prefetch through `apixa/react/advanced` and render hooks only in client components.

Follow [references/react.md](references/react.md). The Server rendering section of that file is required when the app renders on the server.

## 7. Files

Skip this step when the plan leaves files out.

Completion: uploads send `File` or `Blob` on declared `fileFields`. Downloads set `responseType` on the operation. A URL stored for later is a value returned by the backend. A `blob:` URL from `URL.createObjectURL` stays local to the browser session.

Follow [references/files.md](references/files.md).

## 8. Validation and errors

When the plan includes schemas, follow [references/validation.md](references/validation.md). At the boundary where the app already handles HTTP failures, narrow with `isHttpError`, `isApiError`, `isMockError`, and `isTimeoutError`.

## 9. Verify

Completion: the project's typecheck passes, the tests you ran pass, and the report below is filled in. A failing command stays in the report as incomplete.

Follow [references/verification.md](references/verification.md).

## Report

- Installed packages and versions
- Resources and operations added
- Capabilities used: core, mocking, react, files, validation
- Commands run and their results
- Backend facts still missing
- Existing code you left in place
