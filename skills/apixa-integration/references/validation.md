# Validation and errors

## Entity state

`ApiState` maps a resource name to its entity: `{ users: User }`. The old wrapper with `entity`, `list`, `query`, and `operations` is a type error. Custom input and output types come from the operation `schema`.

## Operation schema

`schema` is `{ body?, query?, response? }` and implements Standard Schema. Body and query types use the schema input. The response type uses the schema output. Body and query run before a live or mocked request. `query` validators are synchronous. Response validation runs after `response` processing and `onResponse`, and before the final structural checks. A paginated result validates the whole page object.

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

A resource `schema.response` validates the entity for `getById`, `create`, `update`, `patch`, `getBy`, `findFirst`, and each item of list operations that use the entity. `schema: { entity: false }` on an operation skips that entity schema.

A failed schema throws `SchemaValidationError` (`code: "VALIDATION_ERROR"`, `phase: "body" | "query" | "response"`).

## Errors

Catch at the app's existing error boundary. Classes and guards below are exported from `apixa`.

| Situation | Class | Guard or code |
| --- | --- | --- |
| Any Apixa failure | `ApiError` | `isApiError` |
| HTTP status error | `HttpError` (`status`, `data`) | `isHttpError` |
| Caller abort | `AbortError` | `code === "ABORT"` |
| Deadline | `TimeoutError` | `isTimeoutError` |
| Bad client config | `ConfigError` | `code === "CONFIG"` |
| Body the encoder cannot send | `SerializationError` | `code === "SERIALIZATION"` |
| JSON or collection shape | `ParseError`, `ResponseShapeError` | `PARSE`, `RESPONSE_SHAPE` |
| File rules, missing write body | `ValidationError` | `code === "VALIDATION"`, `violations` |
| Standard Schema | `SchemaValidationError` | `VALIDATION_ERROR` |
| Cross-origin redirect | `SecurityError` | `SECURITY` |
| Key transform cycle or collision | `TransformError` | `TRANSFORM` |
| Mock store | `MockError` | `isMockError` |

`HttpError.status` is the status to branch on. `error.request` keeps headers and body for debugging and is non-enumerable, so a log of the error does not print those fields by default. Still avoid logging `Authorization` yourself.

Mock codes are `MOCK_NOT_FOUND`, `MOCK_DUPLICATE_ID`, `MOCK_INVALID_INPUT`, `MOCK_UNSUPPORTED`, and `MOCK_LOAD`.
