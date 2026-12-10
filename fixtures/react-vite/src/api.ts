import { defineApi } from "apixa";

export type User = { id: string; name: string; email: string; active: boolean };
export type Note = { id: string; title: string };

export const api = defineApi<{ users: User; notes: Note }>()({
  baseURL: "https://example.test",
  resources: {
    users: {
      path: "/users",
      mock: [{ id: "1", name: "Ada", email: "ada@example.com", active: true }],
    },
    notes: {
      path: "/notes",
      paginationConfig: "page",
      mock: [
        { id: "n1", title: "One" },
        { id: "n2", title: "Two" },
      ],
    },
  },
});
