import { beforeEach, describe, expect, it } from "vitest";
import {
  createOpaqueReviewToken,
  parseReviewSessionArtifact,
  reviewArtifactKey,
  saveReviewSessionArtifact,
} from "./review-session-artifact";

describe("same-session review artifact", () => {
  beforeEach(() => sessionStorage.clear());

  it("creates an opaque token and resolves its invited version only in session storage", () => {
    const token = createOpaqueReviewToken();
    expect(token).toMatch(/^rv_[A-Za-z0-9_-]{20,}$/);
    expect(token).not.toContain("demo-townhouse");

    saveReviewSessionArtifact({
      schemaVersion: 1,
      token,
      projectId: "demo-townhouse",
      projectVersionId: "version-demo-townhouse-v2",
    });

    expect(parseReviewSessionArtifact(sessionStorage.getItem(reviewArtifactKey(token)), token)).toMatchObject({
      projectId: "demo-townhouse",
      projectVersionId: "version-demo-townhouse-v2",
    });
  });

  it("rejects a malformed artifact or a token mismatch", () => {
    const token = "rv_0123456789abcdefghijklmn";
    const other = "rv_zyxwvutsrqponmlkjihgfedc";
    const raw = JSON.stringify({ schemaVersion: 1, token, projectId: "demo", projectVersionId: "v2" });

    expect(parseReviewSessionArtifact(raw, other)).toBeNull();
    expect(parseReviewSessionArtifact("{", token)).toBeNull();
  });
});
