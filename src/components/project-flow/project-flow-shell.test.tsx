import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ConceptBoundary } from "./concept-boundary";
import { ProjectFlowShell } from "./project-flow-shell";

describe("ProjectFlowShell", () => {
  afterEach(cleanup);

  it("renders a semantic stage rail and marks the current stage", () => {
    render(
      <ProjectFlowShell
        homeHref="/"
        homeLabel="Trang chủ Home Vision"
        projectHref="/projects/project-1"
        projectBackLabel="Tổng quan dự án"
        stages={[
          { id: "scope", label: "Loại dự án", status: "complete" },
          { id: "timing", label: "Giai đoạn", status: "current" },
          { id: "goal", label: "Mục tiêu", status: "upcoming" },
        ]}
        stageLabel="Tiến trình kiểm tra"
        reflectionLabel="Home Vision đang hiểu"
        reflection={<p>Nhà phố xây mới</p>}
        boundary={<ConceptBoundary />}
      >
        <h1>Câu hỏi hiện tại</h1>
      </ProjectFlowShell>,
    );

    expect(screen.getByRole("navigation", { name: "Tiến trình kiểm tra" })).toBeTruthy();
    expect(
      screen.getByText("Giai đoạn").closest("li")?.getAttribute("aria-current"),
    ).toBe("step");
    expect(screen.getByRole("heading", { name: "Câu hỏi hiện tại" })).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "Tổng quan dự án" }).getAttribute("href"),
    ).toBe("/projects/project-1");
  });

  it("keeps reflection behind an operable disclosure", () => {
    render(
      <ProjectFlowShell
        homeHref="/"
        homeLabel="Trang chủ Home Vision"
        stages={[{ id: "scope", label: "Loại dự án", status: "current" }]}
        stageLabel="Tiến trình kiểm tra"
        reflectionLabel="Home Vision đang hiểu"
        reflection={<p>Chưa có câu trả lời.</p>}
      >
        <h1>Câu hỏi hiện tại</h1>
      </ProjectFlowShell>,
    );

    const disclosure = screen.getByRole("button", {
      name: "Home Vision đang hiểu",
    });
    expect(disclosure.getAttribute("aria-expanded")).toBe("false");

    fireEvent.click(disclosure);

    expect(disclosure.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText("Chưa có câu trả lời.")).toBeTruthy();
  });

  it("shows the full concept-only boundary copy", () => {
    render(<ConceptBoundary />);

    expect(
      screen.getByText(/Kích thước, pháp lý, kết cấu, chi phí/),
    ).toBeTruthy();
  });
});
