import { defineMockApi } from "apixa/mocking";

export const api = defineMockApi({
  resources: {
    users: { type: "users-mock", operations: "read" },
  },
});

export function loadLegacy() {
  return api.users.getAll({ postId: "1" });
}
