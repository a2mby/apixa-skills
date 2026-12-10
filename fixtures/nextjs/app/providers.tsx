"use client";

import { ApixaProvider, QueryClient } from "apixa/react";
import { useState, type ReactNode } from "react";

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(() => new QueryClient({ staleTime: 60_000, retry: false }));
  return <ApixaProvider client={client}>{children}</ApixaProvider>;
}
