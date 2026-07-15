import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { HomeDnaFlow } from "./home-dna-flow";

describe("HomeDnaFlow family and lifestyle stages", () => {
  afterEach(cleanup);

  beforeEach(() => {
    sessionStorage.clear();
  });

  it("uses the shared project shell and exposes a calm editable reflection", () => {
    render(<HomeDnaFlow projectId="demo-townhouse" />);

    expect(
      screen.getByRole("navigation", { name: "Tiến trình Home DNA" }),
    ).toBeTruthy();
    expect(screen.getByText("Nhà phố của gia đình")).toBeTruthy();
    expect(screen.getByText("Bản nháp tạm trong phiên")).toBeTruthy();
    expect(
      screen.getByRole("region", { name: "Home Vision đang hiểu" }),
    ).toBeTruthy();
    expect(
      screen.getByText(/Concept để thảo luận — không phải bản vẽ thi công/),
    ).toBeTruthy();
  });

  it("associates missing family guidance with the household field group", () => {
    render(<HomeDnaFlow />);

    fireEvent.click(screen.getByRole("button", { name: "Tiếp tục" }));

    const error = screen.getByRole("alert");
    const householdGroup = screen.getByRole("group", {
      name: "Gia đình có bao nhiêu người sống thường xuyên?",
    });
    expect(error.textContent).toContain("Chọn quy mô gia đình");
    expect(householdGroup.getAttribute("aria-describedby")).toBe(error.id);
  });

  it("keeps the no-special-need choice exclusive and preserves optional roles", () => {
    render(<HomeDnaFlow />);

    fireEvent.click(screen.getByRole("radio", { name: "3–4 người" }));
    fireEvent.click(screen.getByRole("checkbox", { name: /Có người lớn tuổi/ }));
    fireEvent.click(
      screen.getByRole("checkbox", { name: /Chưa có nhu cầu đặc biệt/ }),
    );
    fireEvent.click(
      screen.getByRole("checkbox", { name: "Vợ/chồng hoặc người đồng hành" }),
    );

    expect(
      (screen.getByRole("checkbox", {
        name: /Có người lớn tuổi/,
      }) as HTMLInputElement).checked,
    ).toBe(false);
    expect(
      (screen.getByRole("checkbox", {
        name: /Chưa có nhu cầu đặc biệt/,
      }) as HTMLInputElement).checked,
    ).toBe(true);
    expect(
      (screen.getByRole("checkbox", {
        name: "Vợ/chồng hoặc người đồng hành",
      }) as HTMLInputElement).checked,
    ).toBe(true);
  });

  it("moves focus to lifestyle and reflects one to five selected routines", async () => {
    render(<HomeDnaFlow />);

    fireEvent.click(screen.getByRole("radio", { name: "3–4 người" }));
    fireEvent.click(screen.getByRole("button", { name: "Tiếp tục" }));

    const lifestyleHeading = screen.getByRole("heading", { name: "Cách sống" });
    await waitFor(() => expect(document.activeElement).toBe(lifestyleHeading));

    fireEvent.click(screen.getByRole("checkbox", { name: /Nấu ăn thường xuyên/ }));
    expect(screen.getByText("1/5 đã chọn")).toBeTruthy();
    expect(
      screen.getByText(/Home Vision sẽ dùng 1 tình huống sống này/),
    ).toBeTruthy();
  });
});
