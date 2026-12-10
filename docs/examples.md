# Examples

Install the skills first ([installation.md](installation.md)). Then ask in the project that should change.

## Integrate

```text
Integrate Apixa into this project.
```

```text
Add an Apixa client for the resources described in docs/openapi.yaml. Use the existing session cookie for auth. Keep the current React Query provider.
```

```text
We have no backend in local dev. Add Apixa with inline mock data that matches src/types/user.ts, and a live client for CI.
```

The integration skill reads the repo before it installs. If the base URL or a payload is not in the repo, it should ask. It should not invent either.

## Upgrade

```text
Upgrade this project from Apixa 2 to Apixa 3.
```

```text
Bump apixa to 3.0.0 and fix the compile errors.
```

The upgrade skill reads the lockfile, lists the breaking changes that this repo hits, and leaves unrelated dependencies alone.

## Fixtures

These apps are the compilation check for the references. Each depends on `apixa@3.0.0` from npm.

| Directory | What it proves |
| --- | --- |
| `fixtures/vanilla` | `defineApi`, a custom operation, inline mock, `getAll` / `create` / `getBy` |
| `fixtures/react-vite` | `ApixaProvider`, `useResourceQuery`, `useResourceMutation`, list invalidation, an infinite query type |
| `fixtures/nextjs` | App Router server prefetch from `apixa/react/advanced`, client hook, `ApixaHydrationBoundary` |
| `fixtures/files` | Multipart `File` upload through an injected transport, file arrays, blob download, mocked file round-trip |
| `fixtures/migration` | A v3 client that runs, and a v2 `defineMockApi` module that fails to typecheck |

Run one app from its directory with `npm test` after `npm install`. The root `npm test` runs all five.
