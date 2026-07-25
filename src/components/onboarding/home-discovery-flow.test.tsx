import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { components } from "@/api/generated/schema";
import { createApiClient } from "@/api/client/api-client";
import { HomeDiscoveryFlow } from "./home-discovery-flow";

const push = vi.fn();

type Discovery = components["schemas"]["HomeDiscoveryDto"];
type Client = Pick<
  ReturnType<typeof createApiClient>,
  | "saveProjectHomeDiscoveryAnswer"
  | "advanceProjectHomeDiscovery"
  | "confirmProjectDiscovery"
>;

const questions: components["schemas"]["HomeDiscoveryQuestionDto"][] = [
  {
    id: "arrival-feeling",
    layer: 1,
    prompt: "Khi trở về nhà, bạn muốn cảm nhận điều gì nhất?",
    purpose: "Khám phá cảm xúc mong muốn.",
    selectionMode: "MULTIPLE",
    maxSelections: 2,
    options: [
      { id: "calm", label: "Bình yên" },
      { id: "warm", label: "Ấm áp" },
      { id: "other", label: "Khác" },
      { id: "unsure", label: "Chưa chắc" },
    ],
    allowOther: true,
    allowUnsure: true,
    sourceAnswerIds: [],
  },
  {
    id: "togetherness",
    layer: 1,
    prompt: "Gia đình thường ở gần nhau như thế nào?",
    purpose: "Hiểu nhịp kết nối.",
    selectionMode: "SINGLE",
    maxSelections: 1,
    options: [
      { id: "shared", label: "Cùng hoạt động" },
      { id: "parallel", label: "Ở gần, làm việc riêng" },
      { id: "other", label: "Khác" },
    ],
    allowOther: true,
    allowUnsure: false,
    sourceAnswerIds: [],
  },
];

function intake(discovery: Discovery) {
  return {
    discovery,
    draft: {},
    completion: {
      family: "NOT_STARTED",
      lifestyle: "NOT_STARTED",
      priorities: "NOT_STARTED",
      site: "NOT_STARTED",
      review: "NOT_STARTED",
    },
    resumePosition: {
      stage: "family",
      prioritySubstep: "SELECT",
      siteSubstep: "MODE",
      view: "STAGE",
      followupIndex: 0,
    },
    followups: [],
    confirmedSnapshotId: null,
    optimisticVersion: 0,
    savedAt: "2026-07-24T00:00:00.000Z",
  } satisfies components["schemas"]["HomeDnaDraftStateDto"];
}

function discovery(overrides: Partial<Discovery> = {}): Discovery {
  return {
    schemaVersion: 2,
    status: "LAYER_1",
    currentLayer: 1,
    questions,
    answers: [],
    synthesis: null,
    ...overrides,
  };
}

function renderFlow(
  source: Discovery,
  client: Client,
  onNavigate?: (href: string) => void,
) {
  return render(
    <HomeDiscoveryFlow
      projectId="00000000-0000-4000-8000-000000000010"
      projectName="Nhà của An"
      initialIntake={intake(source)}
      client={client}
      onNavigate={onNavigate}
    />,
  );
}

describe("HomeDiscoveryFlow", () => {
  afterEach(cleanup);

  it("saves suggestions plus a required Other answer and moves one question at a time", async () => {
    const source = discovery();
    const saved = discovery({
      answers: [
        {
          id: "arrival-feeling",
          questionId: "arrival-feeling",
          selectedOptionIds: ["calm", "other"],
          otherText: "Tôi muốn nghe thấy gia đình nhưng không quá ồn.",
        },
      ],
    });
    const client: Client = {
      saveProjectHomeDiscoveryAnswer: vi.fn().mockResolvedValue(saved),
      advanceProjectHomeDiscovery: vi.fn(),
      confirmProjectDiscovery: vi.fn(),
    };
    renderFlow(source, client);

    fireEvent.click(screen.getByRole("checkbox", { name: "Bình yên" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Khác" }));
    fireEvent.change(screen.getByRole("textbox"), {
      target: {
        value: "Tôi muốn nghe thấy gia đình nhưng không quá ồn.",
      },
    });
    fireEvent.click(screen.getByRole("button", { name: "Tiếp tục" }));

    await waitFor(() =>
      expect(client.saveProjectHomeDiscoveryAnswer).toHaveBeenCalledWith(
        "00000000-0000-4000-8000-000000000010",
        "arrival-feeling",
        {
          expectedVersion: 0,
          selectedOptionIds: ["calm", "other"],
          otherText: "Tôi muốn nghe thấy gia đình nhưng không quá ồn.",
        },
      ),
    );
    expect(
      await screen.findByRole("heading", {
        name: "Gia đình thường ở gần nhau như thế nào?",
      }),
    ).toBeTruthy();
  });

  it("shows a friendly thinking state without technical AI or layer language", async () => {
    const source = discovery({
      answers: questions.map((question) => ({
        id: question.id,
        questionId: question.id,
        selectedOptionIds: [question.options[0].id],
      })),
    });
    let resolveAdvance: ((value: Discovery) => void) | undefined;
    const client: Client = {
      saveProjectHomeDiscoveryAnswer: vi.fn(),
      advanceProjectHomeDiscovery: vi.fn(
        () =>
          new Promise<Discovery>((resolve) => {
            resolveAdvance = resolve;
          }),
      ),
      confirmProjectDiscovery: vi.fn(),
    };
    renderFlow(source, client);

    fireEvent.click(
      screen.getByRole("button", { name: "Tiếp tục sang bước 2" }),
    );
    expect(
      await screen.findByRole("heading", {
        name: "Đang chuẩn bị câu hỏi phù hợp với bạn",
      }),
    ).toBeTruthy();
    expect(
      screen.getByText(/chỉ xử lý những câu trả lời bạn đã cung cấp/),
    ).toBeTruthy();
    expect(screen.queryByText(/AI|Layer/i)).toBeNull();

    const layerTwoQuestion = {
      ...questions[1],
      id: "layer-2-question-1",
      layer: 2 as const,
      prompt: "Điều gì cần được ưu tiên rõ nhất?",
      sourceAnswerIds: ["arrival-feeling"],
    };
    resolveAdvance?.(
      discovery({
        status: "LAYER_2",
        currentLayer: 2,
        questions: [...questions, layerTwoQuestion],
        answers: source.answers,
      }),
    );
    expect(
      await screen.findByRole("heading", {
        name: "Điều gì cần được ưu tiên rõ nhất?",
      }),
    ).toBeTruthy();
  });

  it("confirms the grounded synthesis before continuing to analysis", async () => {
    const synthesis: components["schemas"]["HomeDiscoverySynthesisDto"] = {
      profile: "Gia đình coi trọng sự gần gũi và khoảng riêng linh hoạt.",
      meaningfulMoments: ["Bữa ăn chung", "Thời gian hồi phục"],
      coreNeeds: ["Kết nối tự nhiên", "Yên tĩnh khi cần"],
      priorities: ["Gần gũi", "Linh hoạt"],
      tensions: ["Cởi mở và riêng tư"],
      designPrinciples: ["Nhiều mức kết nối", "Điều chỉnh theo thời điểm"],
      experienceDirections: ["Trở về nhẹ nhàng", "Cùng hiện diện thoải mái"],
      openQuestions: ["Nhịp đón khách chưa rõ"],
      confidence: "HIGH",
      evidenceAnswerIds: ["arrival-feeling", "togetherness"],
    };
    const client: Client = {
      saveProjectHomeDiscoveryAnswer: vi.fn(),
      advanceProjectHomeDiscovery: vi.fn(),
      confirmProjectDiscovery: vi.fn().mockResolvedValue({
        snapshotId: "20000000-0000-4000-8000-000000000001",
        schemaVersion: 2,
        answers: {},
        projectStage: "UNDERSTANDING_REVIEW",
        optimisticVersion: 1,
        confirmedAt: "2026-07-24T00:05:00.000Z",
      }),
    };
    renderFlow(
      discovery({ status: "COMPLETED", currentLayer: 3, synthesis }),
      client,
      push,
    );

    expect(
      screen.getByRole("heading", {
        name: "Chân dung nhu cầu của gia đình bạn",
      }),
    ).toBeTruthy();
    expect(screen.getByText("Nhiều mức kết nối")).toBeTruthy();
    expect(
      screen.getByText(/không phải mặt bằng hay bản vẽ kỹ thuật/),
    ).toBeTruthy();
    expect(screen.queryByText(/Sơ đồ phân khu/)).toBeNull();
    const continueButton = screen.getByRole("button", {
      name: "Tiếp tục đến phân tích",
    });
    fireEvent.click(continueButton);
    await waitFor(() =>
      expect(client.confirmProjectDiscovery).toHaveBeenCalledWith(
        "00000000-0000-4000-8000-000000000010",
        { expectedVersion: 0 },
      ),
    );
    expect(push).toHaveBeenCalledWith(
      "/projects/00000000-0000-4000-8000-000000000010/analysis",
    );
    expect(screen.queryByText(/AI|Layer|Home DNA/i)).toBeNull();
  });
});
