import { ApixaProvider, useResource, useResourceQuery } from "apixa/react";
import { api } from "./api";

export function UsersScreen() {
  return (
    <ApixaProvider config={{ retry: false, staleTime: 0 }}>
      <Users />
    </ApixaProvider>
  );
}

function Users() {
  const users = useResource(api.users, {
    queryKey: ["users"],
    mutations: {
      create: { invalidate: "lists" },
      update: {
        invalidate: "lists",
        optimistic: {
          detail: ([id]) => id,
          update: (current, [, body]) => ({ ...current, ...body }),
        },
      },
    },
  });
  if (users.isPending) return <p>Loading</p>;
  if (users.isError) return <p>{users.error.message}</p>;
  return (
    <div>
      <ul>
        {users.data.map((user) => (
          <li key={user.id}>{user.name}</li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => {
          void users.create({ name: "Grace", email: "grace@example.com", active: true });
        }}
      >
        {users.create.isPending ? "Saving" : "Add"}
      </button>
    </div>
  );
}

export function NotePages() {
  const notes = useResourceQuery(api.notes, {
    queryKey: ["notes"],
    infinite: {
      initialPageParam: 1,
      getNextPageParam: (last) =>
        last.page * last.pageSize < last.total ? last.page + 1 : undefined,
      query: (page: number) => ({ page, pageSize: 1 }),
    },
  });
  return <p>{notes.data?.pages.length ?? 0}</p>;
}
