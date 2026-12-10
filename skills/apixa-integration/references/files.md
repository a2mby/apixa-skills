# Files

A file in a request is a `File` or a `Blob`. A string in a file field is a stored reference from the backend, not bytes to upload. `URL.createObjectURL` is a temporary browser URL. It is not a value to persist. Persist the URL or id the backend returns.

Declare fields on the resource. Writes that contain a `File` or `Blob` send `multipart/form-data`. A write with no binary values stays JSON.

```ts
import { defineApi, parseContentDisposition } from "apixa";

type Doc = { id: string; title: string; file: string; attachments: string[] };

const api = defineApi<{ docs: Doc }>()({
  baseURL: "https://api.example.com",
  resources: {
    docs: {
      path: "/docs",
      fileFields: {
        file: { name: "upload" },
        attachments: { max: 5 },
      },
      operations: {
        download: { method: "GET", path: "/:id/file", responseType: "blob" },
      },
    },
  },
});

await api.docs.create({
  title: "Notes",
  file: file,
  attachments: [a, b],
});

const saved = await api.docs.download({ params: { id: "1" }, full: true });
parseContentDisposition(saved.headers).filename;
```

`fileFields` is a list of names or a map of options. `name` is the multipart part name. Nested objects encode as `a[b]`. An array of only files repeats the field name. An array of objects encodes as `a[0][b]`. `createMany` sends `items[0][field]`, and an alias becomes `items[0][upload]` rather than the entity key. `multipart: { jsonFields, nulls, arrays }` changes encoding. `dataFormat: "json" | "multipart"` forces a format on an operation. Confirm the names against the backend. A caller-built `FormData` is the escape hatch when the backend expects a different shape.

`FileList` from an input becomes `Array.from(input.files)` before it is passed in. Raw `Uint8Array` in a file field throws `SerializationError`. Wrap bytes: `new Blob([bytes], { type: "application/octet-stream" })`.

## Downloads

`responseType` is `"json"` (default), `"text"`, `"blob"`, `"arrayBuffer"`, or `"stream"`. It is set on the operation, not on the call. The result is `string`, `Blob`, `ArrayBuffer`, or `ReadableStream<Uint8Array> | null`. `{ full: true }` includes `status` and `headers`. `parseContentDisposition(headers).filename` is `string | undefined`. Binary bodies are not JSON-parsed or key-transformed. A failed download is an `HttpError` whose `data` is the parsed error body when that body is JSON or text.

React hooks return the unwrapped payload. Read headers with the Core client and `{ full: true }`.

## Progress

`onTransfer` is optional. Without it, nothing is wrapped. Events are `start`, `progress`, `complete`, `error`, `abort`, or `unsupported`. `total` is set only when the runtime knows it. Upload `loaded` is bytes handed to the network, not a server acknowledgement. `detectTransferSupport()` reports what this runtime can observe. Browsers report download progress and report `unsupported` for sized uploads. Node reports both for `Blob`, `File`, and `FormData`.

## Validation

Rules on `fileFields` and `fileLimits` run before the request and before a mocked write. A failure is `ValidationError` with `violations` (`FILE_TOO_LARGE`, `TOO_MANY_FILES`, `TYPE_NOT_ALLOWED`, and siblings). Paths use the sent field name. This is local feedback. The backend validates again. `File.type` and `File.name` are whatever the caller set.

`maxResponseSize` on the operation, or a smaller per-call value, limits a download. `responseAccept` checks the declared `Content-Type`.

## Mock files

A mocked upload stores bytes on the client. `mockFiles` from `apixa` lists them.

```ts
import { defineApi, mockFiles } from "apixa";

const api = defineApi({
  baseURL: "https://example.test",
  resources: {
    docs: {
      path: "/docs",
      fileFields: ["file"],
      mock: [],
      operations: {
        download: {
          method: "GET",
          path: "/:id/file",
          responseType: "blob",
          mock: ({ params, store, files }) => files.get(store.get(params.id).file).blob(),
        },
      },
    },
  },
});
```

`mockFileFixture` and `mockFixtureRef` from `apixa/core` seed bytes without a `File` constructor. `resetMock` from `apixa/core` restores that seed. Mocked `responseType: "stream"` throws `MOCK_UNSUPPORTED`.

## Advanced transfers and presigned URLs

A normal upload is one request. A chunked or resumable upload is opt-in: set `transfer` on a write operation and implement the backend's `initiate`, `uploadPart`, `complete`, and optional `inspect`, `abort`, and `renew` steps. There is no size threshold that switches modes automatically. `createTransferControl` from `apixa/core` pauses and resumes the local schedule. Resume after a process restart is a new call with `transfer.checkpoint` and the same `Blob` or `File`. Checkpoints store layout metadata, not bytes, tokens, or signed URLs. Range resume of a download is not implemented.

Presigned calls opt in with `presigned: { origins: ["https://storage.example.com"] }` on the operation, and `presigned: { url }` on the protocol step or the call. Origins are exact `https` origins. Those requests start with empty credentials. `Authorization`, `Cookie`, and `Host` cannot be added. The signed URL stays out of logs, query keys, and server props. Apixa does not include a cloud storage SDK. The application backend signs the URL.

Mocked resources reject advanced session orchestration with `MOCK_UNSUPPORTED`. Test that protocol with an injected `transport`.
