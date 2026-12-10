import assert from "node:assert/strict";
import { api } from "./api.js";

const list = await api.users.getAll();
assert.equal(list.length, 1);
assert.equal(list[0]?.name, "Ada");

const found = await api.users.getBy("email", "ada@example.com");
assert.ok(found);
assert.equal(found.email, "ada@example.com");
assert.equal(await api.users.exists("1"), true);

const created = await api.users.create({
  name: "Grace",
  email: "grace@example.com",
  active: true,
});
assert.equal(created.name, "Grace");
const stored = await api.users.getById(created.id);
assert.equal(stored.email, "grace@example.com");

await api.users.archive({ params: { id: "1" } });
const archived = await api.users.getById("1");
assert.equal(archived.active, false);

console.log("vanilla fixture ok");
