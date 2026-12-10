import assert from "node:assert/strict";
import { defineApi, mockFiles, parseContentDisposition } from "apixa";
import type { Transport } from "apixa";

type Media = { id: string; title: string; file: string; attachments: string[] };
type Doc = { id: string; title: string; file: string };

const captured: { body?: BodyInit | null } = {};

const transport: Transport = {
  async request(input) {
    if (input.method === "POST") {
      captured.body = input.body;
      const payload = { id: "live-1", title: "Notes", file: "ref", attachments: ["a", "b"] };
      const raw = new Response(JSON.stringify(payload), {
        status: 201,
        headers: { "content-type": "application/json" },
      });
      return { status: 201, headers: raw.headers, raw, body: payload };
    }
    const raw = new Response(new TextEncoder().encode("hello"), {
      status: 200,
      headers: {
        "content-type": "text/plain",
        "content-disposition": 'attachment; filename="notes.txt"',
      },
    });
    return { status: 200, headers: raw.headers, raw, body: await raw.blob() };
  },
};

const api = defineApi<{ media: Media; docs: Doc }>()({
  baseURL: "https://example.test",
  transport,
  resources: {
    media: {
      path: "/media",
      fileFields: {
        file: { name: "upload" },
        attachments: { max: 5 },
      },
      operations: {
        download: { method: "GET", path: "/:id/file", responseType: "blob" },
      },
    },
    docs: {
      path: "/docs",
      fileFields: ["file"],
      mock: [{ id: "1", title: "Seed", file: "seed-file" }],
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

const file = new File(["hello"], "notes.txt", { type: "text/plain" });
const attachments = [
  new File(["a"], "a.txt", { type: "text/plain" }),
  new File(["b"], "b.txt", { type: "text/plain" }),
];

await api.media.create({ title: "Notes", file, attachments });
assert.ok(captured.body instanceof FormData);
const form = captured.body;
assert.ok(form.get("upload") instanceof Blob);
assert.equal(form.getAll("attachments").length, 2);

const saved = await api.media.download({ params: { id: "live-1" }, full: true });
assert.equal(await saved.data.text(), "hello");
assert.equal(parseContentDisposition(saved.headers).filename, "notes.txt");

const created = await api.docs.create({
  title: "Local",
  file: new File(["hello"], "local.txt", { type: "text/plain" }),
});
const downloaded = await api.docs.download({ params: { id: created.id } });
assert.equal(await downloaded.text(), "hello");
assert.ok(mockFiles(api).list().length >= 1);

console.log("files fixture ok");
