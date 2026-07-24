import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Flow3Provider } from "./flow3-provider";
import { ConceptDiagram } from "./concept-diagram";
import { createSyntheticResultFixture } from "./synthetic-result-fixture";
import { createInitialFlow3State, flow3Reducer } from "./result-flow-model";
import { flow3StorageKey, serializeFlow3State } from "./synthetic-flow-storage";
import { AnalysisScreen, ResultScreen } from "./result-screen";
import { viRuntimeCopy } from "@/i18n/locales/vi/runtime";

async function finishHydration() {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

describe("Flow 3 analysis and result surfaces", () => {
  afterEach(cleanup);
  beforeEach(() => sessionStorage.clear());

  it("uses a fully localized heading for the highest-impact missing input", () => {
    expect(viRuntimeCopy["components_result_resultScreen.copy028"]).toBe(
      "Thông tin còn thiếu ảnh hưởng lớn nhất",
    );
  });

  it("shows named job states without a fake percentage", async () => {
    render(
      <Flow3Provider projectId="demo-townhouse">
        <AnalysisScreen projectId="demo-townhouse" />
      </Flow3Provider>,
    );
    await finishHydration();

    expect(screen.queryByText(/%/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Bắt đầu phân tích" }));
    expect(screen.getByText("Đang tổng hợp Home DNA")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Làm mới trạng thái" }));
    fireEvent.click(screen.getByRole("button", { name: "Làm mới trạng thái" }));
    fireEvent.click(screen.getByRole("button", { name: "Làm mới trạng thái" }));

    expect(screen.getByRole("link", { name: "Xem kết quả" })).toBeTruthy();
  });

  it("renders explainable recommendations and a deterministic accessible diagram", async () => {
    let ready = createInitialFlow3State("demo-townhouse");
    ready = flow3Reducer(ready, { type: "START_ANALYSIS" });
    ready = flow3Reducer(ready, { type: "ADVANCE_ANALYSIS" });
    ready = flow3Reducer(ready, { type: "ADVANCE_ANALYSIS" });
    ready = flow3Reducer(ready, { type: "ADVANCE_ANALYSIS" });
    sessionStorage.setItem(flow3StorageKey("demo-townhouse"), serializeFlow3State(ready));
    render(
      <Flow3Provider projectId="demo-townhouse">
        <ResultScreen projectId="demo-townhouse" />
      </Flow3Provider>,
    );
    await finishHydration();

    const firstRecommendation = screen
      .getByRole("heading", { name: "Tổ chức một lõi sinh hoạt chung liên tục." })
      .closest("article");
    expect(firstRecommendation).not.toBeNull();
    expect(within(firstRecommendation!).getByText("Lợi ích dự kiến")).toBeTruthy();
    expect(within(firstRecommendation!).getByText("Trade-off")).toBeTruthy();
    expect(within(firstRecommendation!).getByText("Cần chuyên gia kiểm tra")).toBeTruthy();

    expect(
      screen.getByRole("img", { name: "Sơ đồ zoning concept của gia đình" }),
    ).toBeTruthy();
    expect(screen.getByText("Không theo tỷ lệ")).toBeTruthy();

    fireEvent.click(
      screen.getByRole("radio", { name: "Có, tôi thấy điều cần trao đổi" }),
    );
    fireEvent.click(screen.getByRole("radio", { name: "Đúng hướng để tiếp tục" }));
    expect(
      screen.queryByRole("link", { name: "Thử một thay đổi có kiểm soát" }),
    ).toBeNull();
    expect(
      screen.getByText(/Thay đổi có kiểm soát sẽ được mở ở giai đoạn tiếp theo/),
    ).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "Về danh sách dự án" }).getAttribute("href"),
    ).toBe("/projects");
  });

  it("uses unique accessible SVG IDs and renders additional valid zones", () => {
    const diagram = createSyntheticResultFixture("demo-townhouse").diagram;
    const extended = {
      ...diagram,
      zones: [
        ...diagram.zones,
        {
          id: "zone-work",
          label: "Góc làm việc",
          role: "PRIVATE" as const,
          requirementRefs: ["routine-work"],
        },
      ],
      relationships: [
        ...diagram.relationships,
        {
          fromZoneId: "zone-private",
          toZoneId: "zone-work",
          kind: "ADJACENT" as const,
        },
      ],
    };
    const { container } = render(<><ConceptDiagram diagram={extended} /><ConceptDiagram diagram={extended} /></>);
    const svgs = screen.getAllByRole("img", { name: "Sơ đồ zoning concept của gia đình" });

    expect(svgs).toHaveLength(2);
    expect(container.querySelectorAll("text")).toHaveLength(extended.zones.length * 2);
    expect(svgs[0].getAttribute("aria-labelledby")).not.toBe(svgs[1].getAttribute("aria-labelledby"));
  });
});
