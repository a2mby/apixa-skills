import assert from "node:assert/strict";
import { api } from "./client.js";

const users = await api.users.getAll({ query: { email: "ada@example.com" } });
assert.equal(users.length, 1);
const created = await api.users.create({ name: "Grace", email: "grace@example.com" });
assert.equal((await api.users.getById(created.id)).name, "Grace");
console.log("migration fixture ok");
