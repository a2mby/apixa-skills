# Verification

Run the checks that match what you changed. Record each command and its exit status in the integration report.

1. Typecheck the project with its script (`tsc --noEmit`, `pnpm typecheck`, or the framework build that typechecks). A new import must resolve to a path listed in [contract.md](contract.md).
2. Run the unit or integration tests that cover the touched API module. A mock client in those tests uses the same `defineApi` config as the app, with `mock` or an injected `transport`.
3. For a live resource, compare one call with the backend contract: method, path, query keys, and body shape. `{ full: true }` exposes `status`, `headers`, and `source` when you need the raw envelope.
4. For a mocked resource, run the read and the write the UI uses, then `resetMock` from `apixa/core` if later tests share the client. A custom operation that throws `MOCK_UNSUPPORTED` still needs a `mock` handler or it is unfinished.
5. For React, render the screen that reads and the action that mutates. Confirm the `queryKey` used to prefetch matches the hook, and that the mutation's `invalidate` value covers the queries that should refresh.
6. For files, send a `File` through the declared field and read the download operation's result type (`Blob`, `ArrayBuffer`, `string`, or stream). Confirm a stored URL came from the response body.

A failing check stays in the report. Do not describe the integration as complete while typecheck or those tests fail.

## When something fails

| Symptom | What to check |
| --- | --- |
| Hook result has no `.data` type | `@tanstack/react-query` is missing or not visible from `node_modules/apixa` |
| `ERR_MODULE_NOT_FOUND` for `react` or `zod` | That entry was imported without its peer |
| `ConfigError` mentioning `pagination` on a resource | Use `paginationConfig` on the resource and `pagination` on the operation |
| `MOCK_UNSUPPORTED` | Custom declarative operation has no `mock` handler |
| `MOCK_LOAD` | Dataset id is unknown, or `apixa/mocking/register` was not imported |
| `SerializationError` on a file field | Value is raw bytes. Pass a `File` or `Blob` |
| Server and client show different users | Server `QueryClient` was reused across requests, or the hook `queryKey` differs from prefetch |
| Type error on `update(id, { body })` | The body is the second argument: `update(id, body, options?)` |

Leave the framework's data library in place when it still owns screens you did not migrate. New Apixa screens use the Apixa client. Two clients for one endpoint is unfinished work. List it in the report.
