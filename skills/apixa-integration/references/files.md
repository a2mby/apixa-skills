# Files

A file in a request is a `File` or a `Blob`. A string in a file field is a stored reference from the backend, not bytes to upload. `URL.createObjectURL` is a temporary browser URL. It is not a value to persist. Persist the URL or id the backend returns.

Declare fields the backend contract names. Do not invent part names.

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

`responseType` is set on the operation, not on the call. `{ full: true }` includes `status` and `headers`. React hooks return the unwrapped payload. Read headers with the Core client and `{ full: true }`.

`FileList` from an input becomes `Array.from(input.files)` before it is passed in. Raw `Uint8Array` in a file field throws `SerializationError`. Wrap bytes: `new Blob([bytes], { type: "application/octet-stream" })`. A caller-built `FormData` is the escape hatch when the backend expects a different shape.

Encoding, `responseType` values, progress events, and size limits: [Production file handling](https://github.com/a2mby/apixa/blob/bb1436ee0a9f3002659f0decc964e818c11d280b/docs/guides/features/production-file-handling.md) and [File uploads](https://github.com/a2mby/apixa/blob/bb1436ee0a9f3002659f0decc964e818c11d280b/packages/core/README.md#file-uploads).

## Validation

Rules on `fileFields` and `fileLimits` run before the request and before a mocked write. A failure is `ValidationError`. This is local feedback. The backend validates again. `File.type` and `File.name` are whatever the caller set.

`maxResponseSize` on the operation, or a smaller per-call value, limits a download.

## Mock files

A mocked upload stores bytes on the client. `mockFiles` from `apixa` lists them. `mockFileFixture` and `mockFixtureRef` from `apixa/core` seed bytes without a `File` constructor. `resetMock` from `apixa/core` restores that seed.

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

mockFiles(api);
```

Mock storage behavior: [Mock file storage](https://github.com/a2mby/apixa/blob/bb1436ee0a9f3002659f0decc964e818c11d280b/docs/guides/features/production-file-handling.md).

## Advanced transfers and presigned URLs

A normal upload is one request. A chunked or resumable upload is opt-in, and only when the backend exposes that protocol. There is no size threshold that switches modes automatically. Apixa does not include a cloud storage SDK. The application backend signs the URL.

Presigned origins are exact `https` origins. Those requests start with empty credentials. The signed URL stays out of logs, query keys, and server props. Checkpoints store layout metadata, not bytes, tokens, or signed URLs. Range resume of a download is not implemented.

Protocol, `createTransferControl`, and presigned calls: [Production file handling](https://github.com/a2mby/apixa/blob/bb1436ee0a9f3002659f0decc964e818c11d280b/docs/guides/features/production-file-handling.md) and [Advanced transfers](https://github.com/a2mby/apixa/blob/bb1436ee0a9f3002659f0decc964e818c11d280b/packages/core/README.md#advanced-transfers-v170).

Mocked resources reject advanced session orchestration with `MOCK_UNSUPPORTED`. Test that protocol with an injected `transport`.
