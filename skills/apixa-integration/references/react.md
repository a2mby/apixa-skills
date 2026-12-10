# React and TanStack Query

Install `apixa@3.0.0` and `@tanstack/react-query@^5.90.1` in an app that already has React 18 or 19. The hooks use that application's TanStack cache. They do not add a second cache.

```tsx
import { ApixaProvider, QueryClient, useResourceQuery } from "apixa/react";

const client = new QueryClient({ staleTime: 60_000, retry: false });

export function App() {
  return (
    <ApixaProvider client={client}>
      <Users />
    </ApixaProvider>
  );
}
```

`ApixaProvider` with `config` constructs one client and keeps it. An existing `QueryClientProvider` also works. Use one of them.

`QueryClient` is TanStack's client plus shorthands `staleTime`, `gcTime`, `retry`, `networkMode`, and `meta` for query defaults. An explicit `defaultOptions.queries` value wins over the shorthand. Mutation defaults are untouched.

## Reads

`useResourceQuery` observes one read, default `getAll`. Every other enabled read is an imperative method on the same result (`users.getById(id)`, `users.count()`), backed by `fetchQuery`. Names that collide with TanStack fields live under `users.operations`.

```tsx
"use client";
import { useResourceQuery } from "apixa/react";
import { api } from "./api";

export function Users() {
  const users = useResourceQuery(api.users, { queryKey: ["users"] });
  if (users.isPending) return <p>Loading</p>;
  if (users.isError) return <p>{users.error.message}</p>;
  return (
    <ul>
      {users.data.map((user) => (
        <li key={user.id}>{user.name}</li>
      ))}
    </ul>
  );
}
```

Select another read with `operation` and `args` (the Core argument tuple):

```tsx
useResourceQuery(api.users, {
  queryKey: ["users"],
  operation: "getById",
  args: ["42"],
});
```

An argument builder needs `keyParts`, because a function is not a cache identity. Forward `signal` yourself for a function operation.

List keys are `[...scope, ...queryKey, "list", query?]`. Detail keys use `"detail"` and the id. `signal`, `timeout`, `retry`, `headers`, `meta`, `onTransfer`, and `idempotencyKey` are not part of the key. A header that changes the body belongs in `scope` or `keyParts`. Leave secrets out of both. `File`, `Blob`, `FormData`, `Map`, `Headers`, and the other values TanStack would hash as `{}` throw if they appear in `args`, `query`, or `keyParts`. Send files with a mutation.

`invalidate()`, `invalidateLists()`, and `invalidateDetail(id)` mark matching queries stale.

## Infinite queries

`infinite` on `useResourceQuery` uses `useInfiniteQuery`. You supply `getNextPageParam`. `infinite.query(pageParam)` is valid when Core's options object is the first argument (`getAll`, `findFirst`, `count`, custom reads). `getById`, `getMany`, and `getBy` pass the full tuple through `infinite.args`.

```tsx
const posts = useResourceQuery(api.posts, {
  queryKey: ["posts"],
  infinite: {
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.page * last.pageSize < last.total ? last.page + 1 : undefined,
    query: (page) => ({ page, pageSize: 20 }),
  },
});
```

Switching `infinite` on and off in one mounted component throws. Use a different component or a React `key`. `nextPageInput` from `apixa` can build the next input from a `PageResult`.

## Mutations

`useResourceMutation` exposes every enabled write. `useResource` combines the list query and the mutations on one `queryKey`.

```tsx
import { useResourceMutation } from "apixa/react";

const users = useResourceMutation(api.users, {
  queryKey: ["users"],
  mutations: {
    create: { invalidate: "lists" },
    update: {
      invalidate: "lists",
      optimistic: {
        detail: ([id]) => id,
        update: (current, [, body]) => ({ ...current, ...body }),
      },
    },
    delete: {
      optimistic: { list: (rows, [id]) => rows.filter((row) => row.id !== id) },
    },
  },
});

await users.create({ name: "Ada", email: "ada@example.com" });
await users.update("42", { name: "Grace" });
```

Invalidation runs after success: `"all"` (default), `"lists"`, `false`, a `{ lists, details }` object, or a function. Optimistic updaters are pure. They change cached entries that already have data. A thrown updater sends nothing. `update` and `patch` variables are `[id, body, options?]`.

TanStack mutation `retry` defaults to 0. Set it only when repeating the write is safe. With operation `idempotency`, Apixa reuses one key across those retries.

Query `retry` and Core `retry` are separate budgets. A browser observer retries a few times unless you set `retry: false`. Core `retry` stays off until the client or the call sets it. `POST` and `PATCH` are outside Core's default retry methods.

`File` and `Blob` writes use the same mutation functions and an `onTransfer` option. Progress is component state. It is not a query key.

## Hook-free helpers

`createResourceQueryOptions`, `createResourceInfiniteQueryOptions`, `prefetchResourceQuery`, and `prefetchResourceInfiniteQuery` live in `apixa/react/advanced`. Use them from loaders and Server Components. `operationMutationOptions` is there for a hand-built `useMutation`.

## Server rendering

Server Components cannot call hooks. The root layout holds one browser `QueryClient` in `ApixaProvider`. `ApixaHydrationBoundary` reads that client, so the provider is an ancestor of the boundary. A server page builds a separate request-scoped client from `apixa/react/advanced`, prefetches, and passes `dehydrate(client)` to the boundary. Client children call the hooks with the same `queryKey` and do not create a second provider.

```tsx
"use client";
import { ApixaProvider, QueryClient } from "apixa/react";
import { useState, type ReactNode } from "react";

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(() => new QueryClient({ staleTime: 60_000, retry: false }));
  return <ApixaProvider client={client}>{children}</ApixaProvider>;
}
```

```tsx
import { ApixaHydrationBoundary } from "apixa/react";
import { QueryClient, dehydrate, prefetchResourceQuery } from "apixa/react/advanced";
import { api } from "./api";
import { Users } from "./users";

export default async function Page() {
  const client = new QueryClient();
  await prefetchResourceQuery(client, api.users, { queryKey: ["users"] });
  return (
    <ApixaHydrationBoundary state={dehydrate(client)}>
      <Users />
    </ApixaHydrationBoundary>
  );
}
```

Create that `QueryClient` per request. A shared server client mixes users. Give the client component a `staleTime` when the hydrated list should not refetch immediately. `dehydrate` omits queries whose data is a `Blob`, `File`, `ArrayBuffer`, or `ReadableStream`. Fetch those on the client. Keep signed URLs and secrets out of query keys and out of the dehydrated payload.

`headers` and `meta` on a call are not part of the query key or the dehydrated state.
