import assert from "node:assert/strict";
import { dehydrate } from "apixa/react/advanced";
import { api } from "./api.ts";
import { QueryClient, prefetchResourceQuery } from "apixa/react/advanced";

const client = new QueryClient();
await prefetchResourceQuery(client, api.users, { queryKey: ["users"] });
const state = dehydrate(client);
assert.match(JSON.stringify(state), /Ada/);
console.log("next fixture runtime ok");
