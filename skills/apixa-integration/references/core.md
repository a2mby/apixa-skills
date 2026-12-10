# Core client

Import the curated surface from `apixa`. Reach for `apixa/core` when you need `resetMock`, `MockStore`, or transfer helpers.

```ts
import { defineApi, isHttpError } from "apixa";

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

## Calls

| Operation | Call | Default method and path |
| --- | --- | --- |
| `getAll` | `getAll(options?)` | `GET` resource path |
| `getById` | `getById(id, options?)` | `GET /:id` |
| `create` | `create(body, options?)` | `POST` resource path |
| `update` | `update(id, body, options?)` | `PUT /:id` |
| `patch` | `patch(id, body, options?)` | `PATCH /:id` |
| `delete` | `delete(id, options?)` | `DELETE /:id` |
| `count` | `count(options?)` | `GET /count` |
| `createMany` | `createMany(items, options?)` | `POST /bulk` |
| `deleteMany` | `deleteMany(ids, options?)` | `DELETE /bulk` |
| `getMany` | `getMany(ids, options?)` | `GET` resource path |
| `exists` | `exists(id, options?)` | `GET /:id`, boolean |
| `findFirst` | `findFirst(options?)` | `GET` resource path, entity or `null` |
| `getBy` | `getBy(field, value, options?)` | `GET` resource path, entity or `null` |

Those paths are Core's defaults. Set `operations.<name>.path` when the backend differs. Ask before assuming `/count` or `/bulk` exist.

`create` body is `Omit<Entity, "id">`. `update` and `patch` bodies are `Partial<Entity>`. `update` and `patch` take `(id, body, options?)`. A missing body throws `ValidationError`.

`getMany([])` returns `[]` and sends nothing. A non-empty `getMany` checks id membership against `idKey` (default `"id"`). `options.sortBy` sorts that batch locally and is not a query parameter. `count` accepts a non-negative integer, a digit string, or a small set of envelopes (`count`, `total`, `data`, `records`, and a few siblings) after `response.unwrap`.

## Selection

`operations` disables a built-in with `false`, restores it with `true`, overrides it, or adds a custom name. Presets: `"crud"` (`getAll`, `getById`, `create`, `update`, `delete`), `"read"`, `"all"`. A preset and named overrides combine in one object.

```ts
operations: { preset: "read", create: true, getById: false }
```

## Root query and response

`queryArrayFormat` (`"repeat"` default, `"comma"`, `"brackets"`), `query` (`nulls`, `emptyArrays`, `booleans`), and `querySerializer` belong on `defineApi` only. Nested objects use bracket keys. `Date` becomes an ISO string. `NaN`, cycles, and depth past 64 throw `SerializationError`.

`response` (`unwrap`, `parse`, `validate`) is set on the client, resource, or operation. The most specific layer wins. `false` turns an inherited hook off. `transforms.request` and `transforms.response` rename keys (`camelCase` and the other `KEY_CASES`) with `exclude`, `preserve`, and `maxDepth`. Cycles and collisions throw `TransformError`. `{ full: true }` keeps the pre-pipeline body on `source`.

Paginated operations ignore `response.unwrap` and reject a non-JSON `responseType`.

## Pagination

Resource key: `paginationConfig`. Operation key: `pagination` on `getAll`, `getMany`, or a declarative custom operation. Resource `pagination` throws `ConfigError`. Callers pass `options.pagination` or the same logical keys inside `options.query`, not both.

Accepted values: `true` (page), `"page"`, `"cursor"`, `"offset"`, `"laravel"`, `"laravel-paginator"`, `"strapi"`, `"payload"`, `"nestjs"`, `false`, or `{ strategy?, preset?, fields?, parseList?, params? }`. `slice` limits a client-side `getAll` list and throws `ConfigError` when combined with pagination.

```ts
import { defineApi, nextPageInput } from "apixa";

const api = defineApi<{ users: User }>()({
  baseURL: "https://api.example.com",
  resources: {
    users: { path: "/users", paginationConfig: { strategy: "page", preset: "laravel" } },
  },
});

const page = await api.users.getAll({ pagination: { page: 1, pageSize: 20 } });
const next = nextPageInput(page);
```

`previousPageInput` and `paginationContextKey` are the other navigation helpers. Page results are `PageResult`. The wider union is `PaginatedResult`.

## Time, cancel, retry

Per-call `signal` aborts with `AbortError`. `timeout` is a millisecond number or `{ total?, perAttempt? }` and rejects with `TimeoutError`. `retry` is off until set. Defaults when set: methods `GET`, `HEAD`, `OPTIONS`, `PUT`, `DELETE` (add `POST` or `PATCH` in `methods` when those writes are safe to repeat), statuses `408`, `429`, and `5xx`, `backoff: "exponential"` or `"linear"`, `jitter: "full"`, `"equal"`, or `false`.

```ts
const controller = new AbortController();
await api.users.getAll({
  signal: controller.signal,
  timeout: { total: 5_000, perAttempt: 2_000 },
  retry: { count: 2, delay: 200, maxDelay: 2_000 },
});
```

Settings inherit from client, then resource, then operation, then the call. `responseType` and `redirectOrigins` stay on the operation definition. A per-call `maxResponseSize` can only tighten the operation's limit.

Pass `transport` to replace Fetch in tests. The default transport is Fetch inside Core.
