"use client";

import { useResourceQuery } from "apixa/react";
import { api } from "../lib/api";

export function Users() {
  const users = useResourceQuery(api.users, { queryKey: ["users"], staleTime: 60_000 });
  if (users.isPending) return <p>Loading</p>;
  if (users.isError) return <p>{users.error.message}</p>;
  return (
    <ul>
      {users.data.map((user) => (
        <li key={user.id}>{user.name}</li>
      ))}
    </ul>
  );
}
