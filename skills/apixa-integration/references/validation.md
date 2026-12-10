# Validation and errors

## Entity state

`ApiState` maps a resource name to its entity: `{ users: User }`. The old wrapper with `entity`, `list`, `query`, and `operations` is a type error. Custom input and output types come from the operation `schema`.

## Operation schema

`schema` is `{ body?, query?, response? }` and implements Standard Schema. Put a schema on an operation when the project already validates that payload, or when the user asked for it. Field lists still come from the backend contract.

```ts
import { defineApi, emptyResponse } from "apixa";
import { z } from "zod";

const User = z.object({ id: z.string(), name: z.string(), email: z.string() });

const api = defineApi<{ users: z.infer<typeof User> }>()({
  baseURL: "https://api.example.com",
  resources: {
    users: {
      path: "/users",
      operations: {
        create: { schema: { body: User.omit({ id: true }), response: User } },
        remove: {
          method: "DELETE",
          path: "/:id",
          hasBody: false,
          schema: { response: emptyResponse },
        },
      },
    },
  },
});
```

`emptyResponse` from `apixa` types an empty success as `Promise<void>`.

Any Standard Schema validator can be passed on Core `schema` without installing Zod. Valibot and ArkType stay on that field. `apixa/validation` is the optional Zod 4 helper: its `defineApi` turns a plain object shape into `z.object`, and it re-exports `z`. Install `zod@^4` only when you import that entry.

```ts
import { defineApi, z } from "apixa/validation";
```

Phases, resource `schema`, and `schema: { entity: false }`: [Schemas and ApiState](https://github.com/a2mby/apixa/blob/bb1436ee0a9f3002659f0decc964e818c11d280b/docs/guides/features/schemas.md).

## Errors

Catch at the app's existing error boundary. Classes and guards are exported from `apixa`. Narrow with `isHttpError`, `isApiError`, `isMockError`, and `isTimeoutError`. Branch HTTP failures on `HttpError.status`.

The class table, codes, and `SchemaValidationError` phases: [Errors](https://github.com/a2mby/apixa/blob/bb1436ee0a9f3002659f0decc964e818c11d280b/docs/guides/features/errors.md).

`error.request` keeps headers and body for debugging and is non-enumerable, so a log of the error does not print those fields by default. Still avoid logging `Authorization` yourself.
