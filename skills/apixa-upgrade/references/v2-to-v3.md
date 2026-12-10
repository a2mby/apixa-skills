# v2 to v3

Reviewed against Apixa `docs/guides/migrations/v2-to-v3.md` at commit `bb1436ee0a9f3002659f0decc964e818c11d280b`, for installs of `apixa@2.0.0`, `3.0.0-rc.0`, and `3.0.0-rc.1` moving to `apixa@3.0.0`. Confirm the lockfile's resolved version before editing. Apply a row only when the repository contains that pattern. Do not rewrite a call the app does not make, and do not invent a backend path to replace a removed helper.

Official guide: https://github.com/a2mby/apixa/blob/bb1436ee0a9f3002659f0decc964e818c11d280b/docs/guides/migrations/v2-to-v3.md

Changelog: https://github.com/a2mby/apixa/blob/bb1436ee0a9f3002659f0decc964e818c11d280b/CHANGELOG.md

The guide is the behavior. This file is the search list.

## Removed built-ins

`getBySlug`, `upsert`, and `search` are not generated. `bulkCreate` and `bulkDelete` are not aliases. Keep a call only by declaring a custom operation whose path matches the backend, or replace a search with `getAll({ query })` and an upsert with `update` when that is what the backend does.

```ts
const api = defineApi({
  baseURL: "https://api.example.com",
  resources: {
    posts: {
      path: "/posts",
      operations: {
        getBySlug: { method: "GET", path: "/slug/:slug" },
      },
    },
  },
});

await api.posts.getBySlug({ params: { slug: "hello-world" } });
```

Declarative reads take `(options?)`. Declarative writes take `(body, options?)` unless `hasBody: false`. Section 1 of the guide has the full replacement.

## Positional writes

`update(id, body, options?)` and `patch(id, body, options?)`. The same tuple is the React mutation variable list: `([id, body]) => ...`. A missing body throws `ValidationError`. Section 2 of the guide.

## Mock client removed

`defineMockApi`, `MockApiError`, `InvalidSliceError`, and `MockingErrors` are removed. One `defineApi` with `mock` replaces them. Errors are `MockError` (`isMockError`). A bad `slice` is a `ConfigError` at construction.

```ts
import { defineMockApi } from "apixa/mocking";

const legacy = defineMockApi({
  resources: { users: { type: "users-mock", operations: "read" } },
});
await legacy.users.getAll({ postId: "1" });
```

```ts
import { defineApi } from "apixa";
import "apixa/mocking/register";

const api = defineApi({
  baseURL: "https://api.example.com",
  resources: {
    users: { path: "/users", mock: "users-mock", operations: { preset: "read" } },
  },
});

await api.users.getAll({ query: { postId: "1" } });
```

| v2 | v3 |
| --- | --- |
| `type: "<dataset-id>"` | `path` plus `mock: "<dataset-id>"` and `import "apixa/mocking/register"` |
| Flat `getAll({ postId })` | `getAll({ query: { postId } })` |
| `ctx.rows()` / `ctx.fail` in a function operation | Declarative operation with `mock: ({ store, params, query, body }) => ...` |
| `MockApiError` | `MockError` and `isMockError` |

`loadDataset`, `listDatasetIds`, dataset subpaths, `mockFiles`, `mockFileFixture`, `mockFixtureRef`, and `MockFileStorage` stay. Removal record: [defineMockApi() removed](https://github.com/a2mby/apixa/blob/bb1436ee0a9f3002659f0decc964e818c11d280b/docs/guides/migrations/v2-to-v3.md#definemockapi-removed).

## Middleware

`requestMiddleware`, `responseMiddleware`, and `errorMiddleware` are one `middleware` object: `{ onRequest?, onAttempt?, onAttemptResponse?, onResponse?, onError? }`. Token refresh uses `onError` and `replay`. Section 3 of the guide, and the integration skill's operations reference.

## Other breaks

Search for these. The matching section of the guide is the contract:

- `ApiState` entries are entities. Move operation payloads to `schema`.
- Resource `pagination` throws. Use `paginationConfig` on the resource, `pagination` on the operation, and `options.pagination` or `options.query` on the call.
- `slice` uses array-slice semantics and cannot sit next to pagination.
- Invalid list payloads throw `ResponseShapeError` instead of becoming `[]`.
- Per-call `responseType` and `redirectOrigins` throw `ConfigError`. They stay on the operation.
- Per-call `maxResponseSize` can only tighten the operation limit.
- `retry` uses `count`, `delay`, `maxDelay`, `backoff`, and `jitter`. Legacy `retries`, `baseDelayMs`, and `maxDelayMs` throw `ConfigError`.
- Query serialization (`queryArrayFormat`, `query`, `querySerializer`) is client-wide.

## After the release candidates

These are in `3.0.0` and matter when the lockfile resolved `3.0.0-rc.0` or `3.0.0-rc.1`. The list is [section 9 of the guide](https://github.com/a2mby/apixa/blob/bb1436ee0a9f3002659f0decc964e818c11d280b/docs/guides/migrations/v2-to-v3.md#9-behavior-finalized-after-the-release-candidates):

- React query keys omit per-call `headers` and `meta`. Move a locale or flag into `scope` or `keyParts`.
- `infinite.query` is only for operations whose first argument is request options. `getById`, `getMany`, and `getBy` use `infinite.args`.
- `createMany` multipart aliases and `jsonFields` apply per item (`items[0][profile_image]`).
- A mock rejects a body the live encoder would reject.

Peers for `3.0.0`: Node.js `>=22`, TypeScript `>=5.5`, optional React `^18 || ^19`, optional `@tanstack/react-query` `^5.90.1`, optional `zod` `^4`. Bump a peer only when the installed version is outside that range and the app imports the entry that needs it.
