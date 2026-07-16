import type { components } from "@/api/generated/schema";

type ReviewInvitation = components["schemas"]["ReviewInvitationDto"];

export type ReviewSessionArtifact = Pick<
  ReviewInvitation,
  "projectId" | "projectVersionId"
> & {
  schemaVersion: 1;
  token: string;
};

const tokenPattern = /^rv_[A-Za-z0-9_-]{20,}$/;

export function createOpaqueReviewToken(): string {
  const bytes = new Uint8Array(18);
  crypto.getRandomValues(bytes);
  const encoded = btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
  return `rv_${encoded}`;
}

export function reviewArtifactKey(token: string): string {
  return `home-vision-review-v1-${token}`;
}

export function saveReviewSessionArtifact(artifact: ReviewSessionArtifact): void {
  sessionStorage.setItem(reviewArtifactKey(artifact.token), JSON.stringify(artifact));
}

export function parseReviewSessionArtifact(
  raw: string | null,
  expectedToken: string,
): ReviewSessionArtifact | null {
  if (!raw || !tokenPattern.test(expectedToken)) return null;
  try {
    const value = JSON.parse(raw) as Partial<ReviewSessionArtifact>;
    return value.schemaVersion === 1 &&
      value.token === expectedToken &&
      typeof value.projectId === "string" && value.projectId.length > 0 &&
      typeof value.projectVersionId === "string" && value.projectVersionId.length > 0
      ? value as ReviewSessionArtifact
      : null;
  } catch {
    return null;
  }
}
