# Apixa 3.0.0 contract

Published package: `apixa@3.0.0` on npm, ESM, Node.js `>=22`. One package. `packages/core`, `packages/mocking`, `packages/react`, and `packages/validation` in the Apixa repository are private build inputs. Install `apixa`, then import a subpath.

TypeScript `>=5.5`. Verified runtimes for this release: Node.js 22 and 24, modern browsers, React 18 and 19, Next.js 15 App Router, Vite 6, Cloudflare Workers (`workerd` without `nodejs_compat`), and the Vercel Edge Runtime. `apixa/mocking/node` is Node-only. Deno, Bun, and React Native are not verified.

## Install

Use the project's package manager. Pin `3.0.0` when the task is this contract.

```bash
npm install apixa@3.0.0
pnpm add apixa@3.0.0
yarn add apixa@3.0.0
```

React hooks also need the peers below. Zod is only for `apixa/validation`. npm does not install optional peers.

```bash
npm install apixa@3.0.0 @tanstack/react-query@^5.90.1
npm install zod@^4
```

React `^18.0.0 || ^19.0.0` comes from the application. A Core-only project installs `apixa` and nothing else.

| Import | Also install |
| --- | --- |
| `apixa`, `apixa/core`, `apixa/mocking`, `apixa/mocking/register`, `apixa/mocking/datasets`, `apixa/mocking/datasets/<name>`, `apixa/mocking/node` | nothing |
| `apixa/react` | `react` and `@tanstack/react-query` `^5.90.1` |
| `apixa/react/advanced` | `@tanstack/react-query` `^5.90.1` (no React runtime) |
| `apixa/validation` | `zod` `^4` |

Dataset modules: `users`, `products`, `companies`, `orders`, `posts`, `comments`.

## Entry points

`apixa` exports the curated client, errors, transport helpers, and operation metadata. `apixa/core` is the full Core surface, including `resetMock`, `MockStore`, transfer control, and mock file helpers. `apixa/mocking` is dataset infrastructure. `import "apixa/mocking/register"` is a side effect that lets `mock: "<dataset-id>"` load named datasets. Import it once per process, and only when a resource uses a dataset id.

`apixa/react` is a client module (`"use client"`). `apixa/react/advanced` is the server-safe Query helper entry. `apixa/validation` exports `defineApi` and `z`, and it is the only entry that loads Zod.

Without `@tanstack/react-query`, the three hooks type their result as `ApixaMissingPeer_Install_tanstack_react_query`. Reading `.data` is then a compile error. Install the peer. `skipLibCheck: true` hides the missing-module diagnostic inside `node_modules`; the runtime error remains when the React entry loads.

## Built-ins

A resource `path` generates 13 operations unless `operations` narrows them:

`getAll`, `getById`, `create`, `update`, `delete`, `patch`, `count`, `createMany`, `deleteMany`, `getMany`, `exists`, `findFirst`, `getBy`.

`getBySlug`, `upsert`, and `search` are not generated. `bulkCreate` and `bulkDelete` are not aliases. Declare a custom operation when the backend has that route.

## Not in this release

Vue and Angular subpaths are not published. There is no OpenAPI importer, no online dataset catalog, no storage-provider SDK, and no ranged download resume. Resumable uploads are the advanced transfer protocol in [files.md](files.md), and only when the backend exposes that protocol.

Do not import private names (`@apixa/core` and the other workspace package names). Do not import a removed v2 mock-client function. The `apixa-upgrade` skill is the migration for an app that still has one.

## Several backends

```ts
import { defineApis } from "apixa";

const apis = defineApis({
  shop: {
    baseURL: "https://shop.example.com",
    resources: { products: { path: "/products" } },
  },
  billing: {
    baseURL: "https://billing.example.com",
    resources: { invoices: { path: "/invoices" } },
  },
});

await apis.shop.products.getAll();
```

Each entry is its own client: its own base URL, headers, transport, and mock store.
