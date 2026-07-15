import type { Flow3State } from "./result-flow-model";

const schemaVersion = 1;

export function flow3StorageKey(projectId: string): string {
  return `home-vision-flow3-v1-${projectId}`;
}

export function serializeFlow3State(state: Flow3State): string {
  return JSON.stringify({ schemaVersion, state });
}

function isFlow3State(value: unknown, projectId: string): value is Flow3State {
  if (!value || typeof value !== "object") return false;
  const state = value as Partial<Flow3State>;
  if (
    state.projectId !== projectId ||
    typeof state.projectName !== "string" ||
    !state.analysis ||
    !state.result ||
    !Array.isArray(state.versions) ||
    typeof state.currentProjectVersionId !== "string"
  ) {
    return false;
  }
  const statuses = ["PENDING", "RUNNING", "SUCCEEDED", "FAILED_RETRYABLE"];
  if (!statuses.includes(state.analysis.status)) return false;
  if (![0, 1, 2].includes(state.analysis.currentStep)) return false;
  if (!Array.isArray(state.result.recommendations) || !state.result.diagram) return false;
  if (!state.versions.some((version) => version.id === state.currentProjectVersionId)) {
    return false;
  }
  return state.versions.every(
    (version) =>
      typeof version.id === "string" &&
      typeof version.label === "string" &&
      Array.isArray(version.changed) &&
      Array.isArray(version.retained) &&
      Boolean(version.diagram),
  );
}

export function parseStoredFlow3State(
  raw: string | null,
  projectId: string,
): Flow3State | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { schemaVersion?: unknown; state?: unknown };
    if (parsed.schemaVersion !== schemaVersion) return null;
    return isFlow3State(parsed.state, projectId) ? parsed.state : null;
  } catch {
    return null;
  }
}
