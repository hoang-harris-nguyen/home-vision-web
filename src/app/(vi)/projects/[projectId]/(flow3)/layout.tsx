import type { ReactNode } from "react";
import { Flow3Provider } from "@/components/result/flow3-provider";
import { Flow3RouteGuard } from "@/components/result/flow3-route-guard";

export default async function Flow3Layout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  return (
    <Flow3Provider projectId={projectId} remote>
      <Flow3RouteGuard>{children}</Flow3RouteGuard>
    </Flow3Provider>
  );
}
