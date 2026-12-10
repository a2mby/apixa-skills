# Operations, middleware, and authentication

## Custom operations

Declare a custom operation only when the backend contract has that route. Kind, `hasBody`, and function operations: [Custom operations](https://github.com/a2mby/apixa/blob/bb1436ee0a9f3002659f0decc964e818c11d280b/docs/guides/features/custom-operations.md) and [Operation customization](https://github.com/a2mby/apixa/blob/bb1436ee0a9f3002659f0decc964e818c11d280b/docs/conventions.md#operation-customization).

```ts
import { defineApi } from "apixa";

const api = defineApi<{ users: User }>()({
  baseURL: "https://api.example.com",
  resources: {
    users: {
      path: "/users",
      operations: {
        stats: { method: "GET", path: "/stats" },
        archive: { method: "POST", path: "/:id/archive", hasBody: false },
      },
    },
  },
});

await api.users.stats();
await api.users.archive({ params: { id: "123" } });
```

Path parameters, including parent ids such as `/organizations/:orgId/users/:id`, go in `params` on every call that uses the path. A function operation is `{ kind, run }` and should call `ctx.request` so the call stays on the normal pipeline. Use it when the URL or body is not a single declarative path.

## Middleware

One object, `middleware`, on the client, resource, or operation. Hook names, order, mocked calls, and `replay`: [Middleware](https://github.com/a2mby/apixa/blob/bb1436ee0a9f3002659f0decc964e818c11d280b/docs/guides/features/middleware.md).

## Authentication

Apixa does not ship a login flow. Attach the application's existing session.

A header function runs on every logical request, so a refreshed token is picked up:

```ts
import { defineApi, isHttpError } from "apixa";

const api = defineApi({
  baseURL: "https://api.example.com",
  headers: () => {
    const token = readSessionToken();
    return token ? { Authorization: `Bearer ${token}` } : undefined;
  },
  middleware: {
    onError: [
      async (error, { replay }) => {
        if (isHttpError(error) && error.status === 401 && replay) {
          await refreshSession();
          return replay();
        }
      },
    ],
  },
  resources: { users: { path: "/users" } },
});
```

`readSessionToken` and `refreshSession` are the app's functions. Per-call `headers` are sent and, in React Query, are not part of the query key. Put a locale or tenant that changes the body into `scope` or `keyParts`, not into a secret header stored in the cache.

`idempotency: true` on a write sends `Idempotency-Key`. The backend still decides what the key means. Reads reject the option. Key reuse and `createIdempotencyKey`: [Idempotency keys](https://github.com/a2mby/apixa/blob/bb1436ee0a9f3002659f0decc964e818c11d280b/packages/core/README.md#idempotency-keys).

```ts
await api.orders.create(body, { idempotencyKey: "checkout-42" });
```

## Redirects

Cross-origin redirect behavior, `SecurityError`, and `redirectOrigins` are in the [v1.8.0 notes of the public API contract](https://github.com/a2mby/apixa/blob/bb1436ee0a9f3002659f0decc964e818c11d280b/docs/public-api.md). List a CDN origin on the operation only when that hop is intentional. Browsers hide redirect targets, so a browser redirect fails closed. Return the URL in JSON and use a presigned request, documented in [files.md](files.md).
