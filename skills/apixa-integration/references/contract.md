# Apixa 3.0.0 contract

Published package: `apixa@3.0.0` on npm, ESM, Node.js `>=22`. One package. `packages/core`, `packages/mocking`, `packages/react`, and `packages/validation` in the Apixa repository are private build inputs. Install `apixa`, then import a subpath. Do not import private names (`@apixa/core` and the other workspace package names).

TypeScript `>=5.5`. Confirm the lockfile resolves `apixa@3.0.0` before the first import. A different resolved version belongs to the `apixa-upgrade` skill. Follow the installed package and the Apixa documents pinned below. Do not invent an export, an option, or a backend route that those sources do not show.

Entry points and the curated export list: [Public API contract](https://github.com/a2mby/apixa/blob/bb1436ee0a9f3002659f0decc964e818c11d280b/docs/public-api.md#entry-points).

Verified runtimes, and the platforms that are not verified: [Runtime support](https://github.com/a2mby/apixa/blob/bb1436ee0a9f3002659f0decc964e818c11d280b/docs/public-api.md#runtime-support). `apixa/mocking/node` is Node-only.

## Install

Use the project's package manager. Pin `3.0.0` when the task is this contract. Install a peer only when the plan imports the entry that requires it. npm does not install optional peers. A Core-only project installs `apixa` and nothing else.

```bash
npm install apixa@3.0.0
pnpm add apixa@3.0.0
yarn add apixa@3.0.0
```

| Import | Also install |
| --- | --- |
| `apixa`, `apixa/core`, `apixa/mocking`, `apixa/mocking/register`, `apixa/mocking/datasets`, `apixa/mocking/datasets/<name>`, `apixa/mocking/node` | nothing |
| `apixa/react` | `react` `^18.0.0 \|\| ^19.0.0` (the application already has it) and `@tanstack/react-query` `^5.90.1` |
| `apixa/react/advanced` | `@tanstack/react-query` `^5.90.1` (no React runtime) |
| `apixa/validation` | `zod` `^4` |

```bash
npm install apixa@3.0.0 @tanstack/react-query@^5.90.1
npm install zod@^4
```

Dataset modules: `users`, `products`, `companies`, `orders`, `posts`, `comments`. Install notes: [Install and choose an entry point](https://github.com/a2mby/apixa/blob/bb1436ee0a9f3002659f0decc964e818c11d280b/docs/guides/getting-started/install-apixa.md).

`import "apixa/mocking/register"` is a side effect that lets `mock: "<dataset-id>"` load named datasets. Import it once per process, and only when a resource uses a dataset id. Inline arrays and providers do not need it.

`apixa/react` is a client module (`"use client"`). `apixa/react/advanced` is the server-safe Query helper entry. `apixa/validation` is the only entry that loads Zod.

Without `@tanstack/react-query`, the three hooks type their result as `ApixaMissingPeer_Install_tanstack_react_query`. Reading `.data` is then a compile error. Install the peer. `skipLibCheck: true` hides the missing-module diagnostic inside `node_modules`; the runtime error remains when the React entry loads.

## Built-ins

A resource `path` generates 13 operations unless `operations` narrows them. Names, methods, and default paths: [Operation customization](https://github.com/a2mby/apixa/blob/bb1436ee0a9f3002659f0decc964e818c11d280b/docs/conventions.md#operation-customization). Those defaults are not proof the backend implements the route. Override `operations.<name>.path` when the backend differs. Ask before assuming `/count` or `/bulk` exist.

`getBySlug`, `upsert`, and `search` are not generated. `bulkCreate` and `bulkDelete` are not aliases. A path that is not one of the 13 built-ins is a custom operation taken from the backend contract. Leave that resource out until the path and the payload are written down. See [Custom operations](https://github.com/a2mby/apixa/blob/bb1436ee0a9f3002659f0decc964e818c11d280b/docs/guides/features/custom-operations.md).

## Not in this release

Vue and Angular subpaths are not published. There is no OpenAPI importer, no online dataset catalog, no storage-provider SDK, and no ranged download resume. Resumable uploads are the advanced transfer protocol in [files.md](files.md), and only when the backend exposes that protocol.

Do not import a removed v2 mock-client function. The `apixa-upgrade` skill is the migration for an app that still has one.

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
