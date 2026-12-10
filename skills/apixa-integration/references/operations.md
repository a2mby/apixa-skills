# Operations, middleware, and authentication

## Custom operations

Declarative HTTP operations take `method` and `path`. `kind` is derived: `GET`, `HEAD`, and `OPTIONS` are reads; `POST`, `PUT`, `PATCH`, and `DELETE` are writes. An explicit `kind` must match. Reads are called with one options object. Writes default to `(body, options?)`. Set `hasBody: false` when a write has no body.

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
        exportUser: {
          kind: "read",
          run: (ctx, id: string) => ctx.request({ method: "GET", path: `/${id}/export` }),
        },
      },
    },
  },
});

await api.users.stats();
await api.users.archive({ params: { id: "123" } });
await api.users.exportUser("123");
```

A function operation is `{ kind, run }`. `ctx.request` goes through the same pipeline as a declarative call. Use it when the URL or body is not a single declarative path. Built-in overrides keep the built-in's kind.

Path parameters go in `params`. Extra parent parameters (`/organizations/:orgId/users/:id`) are part of that object on every call that uses the path.

## Middleware

One object, `middleware`, on the client, resource, or operation. Hooks: `onRequest`, `onAttempt`, `onAttemptResponse`, `onResponse`, `onError`. Order is client, then resource, then operation. `onRequest` sees `request.query` after key transforms. Body transforms run after `onRequest`. `onResponse` runs after unwrap, transforms, parse, and validate, and before `schema.response`. `onAttempt` and `onAttemptResponse` wrap each live HTTP attempt. `retry()` from `onAttemptResponse` spends the remaining retry budget.

```ts
import { defineApi, isHttpError } from "apixa";

const api = defineApi({
  baseURL: "https://api.example.com",
  middleware: {
    onRequest: [(request) => request.headers.set("X-Trace", "1")],
    onError: [
      async (error, { replay }) => {
        if (isHttpError(error) && error.status === 401 && replay) return replay();
      },
    ],
  },
  resources: { users: { path: "/users" } },
});
```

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

`idempotency: true` on a write sends `Idempotency-Key`. Core reuses that key for its own retries and for an error-middleware replay. The backend still decides what the key means. Reads reject the option. Function operations set the header themselves inside `ctx.request`.

```ts
await api.orders.create(body, { idempotencyKey: "checkout-42" });
```

`createIdempotencyKey` from `apixa/core` asks the operation's generator for a key when a caller retries the whole call.

## Redirects

The Fetch transport follows same-origin redirects. A cross-origin redirect throws `SecurityError` before the next host is contacted. List a CDN origin on the operation with `redirectOrigins` when that hop is intentional. It is followed with `GET` or `HEAD` and no headers, cookies, or body. Browsers hide redirect targets, so a browser redirect fails closed. Return the URL in JSON and use a presigned request, documented in [files.md](files.md).
