import { QueryClient, prefetchResourceQuery } from "apixa/react/advanced";
import { api } from "./api";

export function loadUsers() {
  const client = new QueryClient();
  return prefetchResourceQuery(client, api.users, { queryKey: ["users"] }).then(() => client);
}
