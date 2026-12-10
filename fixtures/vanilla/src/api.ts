import { defineApi } from "apixa";

export type User = { id: string; name: string; email: string; active: boolean };

export const api = defineApi<{ users: User }>()({
  baseURL: "https://example.test",
  headers: () => ({ "X-Client": "vanilla-fixture" }),
  resources: {
    users: {
      path: "/users",
      mock: [{ id: "1", name: "Ada", email: "ada@example.com", active: true }],
      operations: {
        archive: {
          method: "POST",
          path: "/:id/archive",
          hasBody: false,
          mock: ({ params, store }) => store.patch(params.id, { active: false }),
        },
      },
    },
  },
});
