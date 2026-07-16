"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useFlow3 } from "./flow3-provider";
import { getCanonicalFlow3Route, isFlow3RouteAllowed } from "./result-flow-model";

export function Flow3RouteGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { state, hydrated } = useFlow3();
  const allowed = hydrated && isFlow3RouteAllowed(state, pathname);

  useEffect(() => {
    if (hydrated && !allowed) router.replace(getCanonicalFlow3Route(state));
  }, [allowed, hydrated, router, state]);

  return allowed ? children : null;
}
