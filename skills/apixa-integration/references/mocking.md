# Mocking

`defineApi` is the only client. `mock` on a resource runs that resource in memory. Other resources on the same client stay live. `apixa/mocking` loads datasets. It does not define a second client.

```ts
import { defineApi } from "apixa";
import "apixa/mocking/register";

const api = defineApi({
  baseURL: "https://api.example.com",
  resources: {
    pets: {
      path: "/pets",
      mock: [
        { id: "1", name: "Rex" },
        { id: "2", name: "Tom" },
      ],
    },
    users: { path: "/users", mock: "users-mock" },
    tasks: {
      path: "/tasks",
      mock: async () => [{ id: "t1", title: "Write docs" }],
    },
    payments: { path: "/payments" },
  },
});
```

Inline arrays and providers need no register import. A string id does. The side-effect import runs once per process. Published typed modules are `apixa/mocking/datasets/users` and the five siblings (`products`, `companies`, `orders`, `posts`, `comments`). Their ids are `<name>-mock`. Other catalog ids load through `mock: "<id>"` after register. `listDatasetIds` from `apixa/mocking` lists them. `apixa/mocking/node` (`listDatasets`, `loadDataset`, `getDataset`) reads the filesystem and stays out of browser bundles.

`mock: { data, seed }` takes records, a provider, or an id. `seed: { limit, offset }` keeps a window. The array you pass is copied on first use.

Filters and page keys belong under `query`. Flat keys match by string equality. An array value means any of those values. Nested filter paths are not supported.

```ts
await api.pets.getAll({ query: { name: "Rex" } });
await api.users.getAll({ query: { page: 1, pageSize: 20 } });
```

`paginationConfig: "page"` returns `{ data, total, page, pageSize }`. `"cursor"` returns `{ data, nextCursor }`. `"offset"` returns `{ data, total, offset, pageSize, nextOffset }`. Invalid page numbers throw `MockError` (`MOCK_INVALID_INPUT`). An empty page is an empty `data` array.

## Custom behavior

Built-ins simulate their own intent. A declarative custom operation does not. Give it a `mock` handler or a mocked call throws `MockError` with `MOCK_UNSUPPORTED`. The handler runs only when the resource is mocked. The live resource ignores `mock` and performs the HTTP call.

```ts
import { defineApi } from "apixa";

const api = defineApi({
  baseURL: "https://api.example.com",
  resources: {
    users: {
      path: "/users",
      mock: [{ id: "1", name: "Ada", active: true }],
      operations: {
        archive: {
          method: "POST",
          path: "/:id/archive",
          hasBody: false,
          mock: ({ params, store }) => store.patch(params.id, { archived: true }),
        },
      },
    },
  },
});

await api.users.archive({ params: { id: "1" } });
```

`store` supports `get`, `exists`, `list`, `create`, `update`, `patch`, and `delete`. `records` is a snapshot. Return the value the caller should see. It still passes through response handling and `schema.response`.

Copy records from the backend contract. Do not invent fields the contract does not have. A named dataset is appropriate when its entity matches the resource. When it does not, use an inline array taken from the contract.

## Reset and isolation

```ts
import { resetMock } from "apixa/core";

resetMock(api);
```

Each `defineApi()` call has its own stores. A module-level client keeps mutations between requests. On a server, construct the client per request when one request must not see another request's writes. `resetMock` restores the seed.

A mocked `create` generates an id when every id already in the store is numeric, including numeric strings such as `"1"`. An empty store, or a store whose ids are not numeric, does not invent one. Seed a numeric id or insert through a `mock` handler that sets `id`.

Mock errors are `MockError`. Narrow with `isMockError`. Codes: `MOCK_NOT_FOUND`, `MOCK_DUPLICATE_ID`, `MOCK_INVALID_INPUT`, `MOCK_UNSUPPORTED`, `MOCK_LOAD`. An unknown dataset id fails on the first call (`MOCK_LOAD`), not at construction. A bad `slice` throws `ConfigError` at construction.

A mocked request rejects a body the live encoder would reject (`SerializationError` for cycles, `BigInt`, `NaN`, raw bytes in a file field). Function `ctx.request` against a mock simulates a small set of shapes (`GET`/`POST` `""`, `GET`/`PUT`/`PATCH`/`DELETE` `/:id`, `GET /count`, `POST`/`DELETE /bulk`). Anything else throws `MOCK_UNSUPPORTED`.

Virtual files and `mockFiles` are in [files.md](files.md).
