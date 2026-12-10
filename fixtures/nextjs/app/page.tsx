import { ApixaHydrationBoundary } from "apixa/react";
import { dehydrate } from "apixa/react/advanced";
import { loadUsers } from "../lib/load";
import { Users } from "./users";

export default async function Page() {
  const client = await loadUsers();
  return (
    <ApixaHydrationBoundary state={dehydrate(client)}>
      <Users />
    </ApixaHydrationBoundary>
  );
}
