import { viRuntimeCopy } from "@/i18n/locales/vi/runtime";
import type {
  ConflictView,
  DiagramState,
  InputReference,
  LightResultView,
  RecommendationView,
} from "./result-flow-model";
import { mockUuid } from "@/api/mock-contract";
const refs: Record<string, InputReference> = {
  shared: {
    kind: "PRIORITY",
    id: mockUuid("priority-shared-space"),
    label: viRuntimeCopy["components_result_syntheticResultFixture.copy001"],
  },
  storage: {
    kind: "PRIORITY",
    id: mockUuid("priority-storage"),
    label: viRuntimeCopy["components_result_syntheticResultFixture.copy002"],
  },
  privacy: {
    kind: "PRIORITY",
    id: mockUuid("priority-privacy"),
    label: viRuntimeCopy["components_result_syntheticResultFixture.copy003"],
  },
  cooking: {
    kind: "FACT",
    id: mockUuid("routine-cooking"),
    label: viRuntimeCopy["components_result_syntheticResultFixture.copy004"],
  },
  land: {
    kind: "UNKNOWN",
    id: mockUuid("unknown-site-dimensions"),
    label: viRuntimeCopy["components_result_syntheticResultFixture.copy005"],
  },
};
const conflict: ConflictView = {
  id: mockUuid("conflict-shared-privacy"),
  title: viRuntimeCopy["components_result_syntheticResultFixture.copy006"],
  explanation:
    viRuntimeCopy["components_result_syntheticResultFixture.copy007"],
  inputRefs: [refs.shared, refs.privacy, refs.land],
  paths: [
    {
      title: viRuntimeCopy["components_result_syntheticResultFixture.copy008"],
      benefit:
        viRuntimeCopy["components_result_syntheticResultFixture.copy009"],
      costOrTradeOff:
        viRuntimeCopy["components_result_syntheticResultFixture.copy010"],
    },
    {
      title: viRuntimeCopy["components_result_syntheticResultFixture.copy011"],
      benefit:
        viRuntimeCopy["components_result_syntheticResultFixture.copy012"],
      costOrTradeOff:
        viRuntimeCopy["components_result_syntheticResultFixture.copy013"],
    },
  ],
  confidence: "MEDIUM",
  missingInformation: [
    viRuntimeCopy["components_result_syntheticResultFixture.copy014"],
  ],
};
const recommendations: RecommendationView[] = [
  {
    id: mockUuid("recommendation-shared-core"),
    rank: 1,
    title: viRuntimeCopy["components_result_syntheticResultFixture.copy015"],
    rationale:
      viRuntimeCopy["components_result_syntheticResultFixture.copy016"],
    inputRefs: [refs.shared, refs.cooking],
    expectedBenefit:
      viRuntimeCopy["components_result_syntheticResultFixture.copy017"],
    tradeOffs: [
      viRuntimeCopy["components_result_syntheticResultFixture.copy018"],
    ],
    confidence: "MEDIUM",
    confidenceReason:
      viRuntimeCopy["components_result_syntheticResultFixture.copy019"],
    professionalChecks: [
      viRuntimeCopy["components_result_syntheticResultFixture.copy020"],
      viRuntimeCopy["components_result_syntheticResultFixture.copy021"],
      viRuntimeCopy["components_result_syntheticResultFixture.copy022"],
    ],
    nextQuestion:
      viRuntimeCopy["components_result_syntheticResultFixture.copy023"],
  },
  {
    id: mockUuid("recommendation-activity-storage"),
    rank: 2,
    title: viRuntimeCopy["components_result_syntheticResultFixture.copy024"],
    rationale:
      viRuntimeCopy["components_result_syntheticResultFixture.copy025"],
    inputRefs: [refs.storage, refs.cooking],
    expectedBenefit:
      viRuntimeCopy["components_result_syntheticResultFixture.copy026"],
    tradeOffs: [
      viRuntimeCopy["components_result_syntheticResultFixture.copy027"],
    ],
    confidence: "MEDIUM",
    confidenceReason:
      viRuntimeCopy["components_result_syntheticResultFixture.copy028"],
    professionalChecks: [
      viRuntimeCopy["components_result_syntheticResultFixture.copy029"],
      viRuntimeCopy["components_result_syntheticResultFixture.copy030"],
    ],
    nextQuestion: null,
  },
  {
    id: mockUuid("recommendation-privacy-buffer"),
    rank: 3,
    title: viRuntimeCopy["components_result_syntheticResultFixture.copy031"],
    rationale:
      viRuntimeCopy["components_result_syntheticResultFixture.copy032"],
    inputRefs: [refs.privacy, refs.shared],
    expectedBenefit:
      viRuntimeCopy["components_result_syntheticResultFixture.copy033"],
    tradeOffs: [
      viRuntimeCopy["components_result_syntheticResultFixture.copy034"],
    ],
    confidence: "MEDIUM",
    confidenceReason:
      viRuntimeCopy["components_result_syntheticResultFixture.copy035"],
    professionalChecks: [
      viRuntimeCopy["components_result_syntheticResultFixture.copy036"],
      viRuntimeCopy["components_result_syntheticResultFixture.copy037"],
      viRuntimeCopy["components_result_syntheticResultFixture.copy038"],
    ],
    nextQuestion: null,
  },
];
const diagram: DiagramState = {
  schemaVersion: 1,
  zones: [
    {
      id: mockUuid("zone-shared"),
      label: viRuntimeCopy["components_result_syntheticResultFixture.copy039"],
      role: "COMMON",
      requirementRefs: [refs.shared.id],
    },
    {
      id: mockUuid("zone-kitchen"),
      label: viRuntimeCopy["components_result_syntheticResultFixture.copy040"],
      role: "SERVICE",
      requirementRefs: [refs.cooking.id, refs.storage.id],
    },
    {
      id: mockUuid("zone-buffer"),
      label: viRuntimeCopy["components_result_syntheticResultFixture.copy041"],
      role: "BUFFER",
      requirementRefs: [refs.privacy.id, refs.storage.id],
    },
    {
      id: mockUuid("zone-private"),
      label: viRuntimeCopy["components_result_syntheticResultFixture.copy042"],
      role: "PRIVATE",
      requirementRefs: [refs.privacy.id],
    },
  ],
  relationships: [
    {
      fromZoneId: mockUuid("zone-shared"),
      toZoneId: mockUuid("zone-kitchen"),
      kind: "CONNECTED",
    },
    {
      fromZoneId: mockUuid("zone-shared"),
      toZoneId: mockUuid("zone-buffer"),
      kind: "ADJACENT",
    },
    {
      fromZoneId: mockUuid("zone-buffer"),
      toZoneId: mockUuid("zone-private"),
      kind: "BUFFERED",
    },
  ],
  assumptions: [
    viRuntimeCopy["components_result_syntheticResultFixture.copy043"],
  ],
};
export function createSyntheticResultFixture(
  projectId: string,
): LightResultView {
  return {
    id: mockUuid(`${projectId}:result:1`),
    projectVersionId: mockUuid(`${projectId}:version:1`),
    conceptSummary:
      viRuntimeCopy["components_result_syntheticResultFixture.copy044"],
    recommendations,
    insight: { kind: "CONFLICT", conflict },
    diagram,
    assumptions: [
      viRuntimeCopy["components_result_syntheticResultFixture.copy045"],
      viRuntimeCopy["components_result_syntheticResultFixture.copy046"],
    ],
    professionalChecks: [
      viRuntimeCopy["components_result_syntheticResultFixture.copy047"],
      viRuntimeCopy["components_result_syntheticResultFixture.copy048"],
    ],
    ahaDecision: null,
    createdAt: "2026-01-01T00:00:00.000Z",
  };
}
