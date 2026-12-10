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

Inline arrays and providers need no register import. A string id does. The side-effect import runs once per process. Published typed modules are `apixa/mocking/datasets/users` and the five siblings (`products`, `companies`, `orders`, `posts`, `comments`). Their ids are `<name>-mock`. `apixa/mocking/node` reads the filesystem and stays out of browser bundles.

Copy records from the backend contract. Do not invent fields the contract does not have. A named dataset is appropriate when its entity matches the resource. When it does not, use an inline array taken from the contract.

Filters, pages, seeds, and generated ids: [Mocking](https://github.com/a2mby/apixa/blob/bb1436ee0a9f3002659f0decc964e818c11d280b/docs/guides/features/mocking.md) and [Mocking a Core resource](https://github.com/a2mby/apixa/blob/bb1436ee0a9f3002659f0decc964e818c11d280b/packages/mocking/README.md#mocking-a-core-resource).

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

Return the value the caller should see. Handler context and `store`: [Custom operations in the mocking guide](https://github.com/a2mby/apixa/blob/bb1436ee0a9f3002659f0decc964e818c11d280b/docs/guides/features/mocking.md#custom-operations).

## Reset and isolation

```ts
import { resetMock } from "apixa/core";

resetMock(api);
```

Each `defineApi()` call has its own stores. A module-level client keeps mutations between requests. On a server, construct the client per request when one request must not see another request's writes. `resetMock` restores the seed.

Narrow mock failures with `isMockError`. Classes and codes: [Errors](https://github.com/a2mby/apixa/blob/bb1436ee0a9f3002659f0decc964e818c11d280b/docs/guides/features/errors.md).

Virtual files and `mockFiles` are in [files.md](files.md).
