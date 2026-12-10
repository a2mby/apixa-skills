# Core client

Import the curated surface from `apixa`. Reach for `apixa/core` when you need `resetMock`, `MockStore`, or transfer helpers. Resource paths, methods, and payload fields come from the repo or the user. Do not invent them.

```ts
import { defineApi } from "apixa";

type User = { id: string; name: string; email: string };

const api = defineApi<{ users: User }>()({
  baseURL: "https://api.example.com",
  headers: { Accept: "application/json" },
  resources: {
    users: { path: "/users" },
  },
});

const users = await api.users.getAll();
const user = await api.users.getById("123");
const created = await api.users.create({ name: "Ada", email: "ada@example.com" });
await api.users.update(created.id, { name: "Ada Lovelace" });
await api.users.patch(created.id, { email: "ada@example.com" });
await api.users.delete(created.id);
```

The generic maps a resource name to its entity. It does not wrap `entity`, `list`, `query`, and `operations`. Omit the generic and let an inline `mock` array supply the entity when that array is the contract you have.

Calls return `Promise<T>` with the processed body. `{ full: true }` returns `ApiResponse<T>` (`data`, `status`, `headers`, `source`).

Built-in call shapes, default methods, and default paths: [Operation customization](https://github.com/a2mby/apixa/blob/bb1436ee0a9f3002659f0decc964e818c11d280b/docs/conventions.md#operation-customization). Set `operations.<name>.path` when the backend differs. `update` and `patch` take `(id, body, options?)`. A missing body throws `ValidationError`.

`operations` disables a built-in with `false`, restores it with `true`, overrides it, or adds a custom name. Presets: `"crud"`, `"read"`, `"all"`. A preset and named overrides combine in one object. Selection does not create a backend route.

```ts
operations: { preset: "read", create: true, getById: false }
```

Query serialization, `response` hooks, and key transforms: [Configuration shape](https://github.com/a2mby/apixa/blob/bb1436ee0a9f3002659f0decc964e818c11d280b/docs/conventions.md#configuration-shape) and [Core response processing](https://github.com/a2mby/apixa/blob/bb1436ee0a9f3002659f0decc964e818c11d280b/packages/core/README.md#response-processing-query-options-transforms-and-pagination). Add one only when the backend contract needs it.

Pagination uses `paginationConfig` on the resource and `pagination` on `getAll`, `getMany`, or a declarative custom operation. Resource `pagination` throws `ConfigError`. Callers pass `options.pagination` or the same logical keys inside `options.query`, not both. Strategies and page helpers: [Pagination](https://github.com/a2mby/apixa/blob/bb1436ee0a9f3002659f0decc964e818c11d280b/docs/guides/features/pagination.md).

`retry` is off until the client, the resource, the operation, or the call sets it. `signal` aborts with `AbortError`. `timeout` rejects with `TimeoutError`. Budgets and which methods retry: [Retries and timeouts](https://github.com/a2mby/apixa/blob/bb1436ee0a9f3002659f0decc964e818c11d280b/packages/core/README.md#retries-and-timeouts). `responseType` and `redirectOrigins` stay on the operation definition.

Pass `transport` to replace Fetch in tests. The default transport is Fetch inside Core.

Starting point: [Define your first API](https://github.com/a2mby/apixa/blob/bb1436ee0a9f3002659f0decc964e818c11d280b/docs/guides/getting-started/define-your-first-api.md).
