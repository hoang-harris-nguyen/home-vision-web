export function assertChildrenExited(graceful, killed) {
  if (graceful.every(Boolean) || killed.every(Boolean)) return;
  throw new Error("Failed to terminate all project API runner child processes.");
}
