import type { ReactNode } from "react";
import { Flow3Provider } from "@/components/result/flow3-provider";

export default async function Flow3Layout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  return <Flow3Provider projectId={projectId}>{children}</Flow3Provider>;
}
