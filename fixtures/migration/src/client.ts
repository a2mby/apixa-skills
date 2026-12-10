import { defineApi } from "apixa";

export type User = { id: string; name: string; email: string };

export const api = defineApi<{ users: User }>()({
  baseURL: "https://example.test",
  resources: {
    users: {
      path: "/users",
      mock: [{ id: "1", name: "Ada", email: "ada@example.com" }],
      operations: { preset: "read", create: true },
    },
  },
});
