import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Flow3Provider, useFlow3 } from "./flow3-provider";
import { flow3StorageKey, serializeFlow3State } from "./synthetic-flow-storage";
import { createInitialFlow3State, flow3Reducer } from "./result-flow-model";

function Probe() {
  const { state } = useFlow3();
  return <p>{state.analysis.status}</p>;
}

describe("Flow3Provider", () => {
  afterEach(cleanup);
  beforeEach(() => sessionStorage.clear());

  it("hydrates a project-scoped analysis job without starting another one", async () => {
    const running = flow3Reducer(createInitialFlow3State("demo-townhouse"), {
      type: "START_ANALYSIS",
    });
    sessionStorage.setItem(
      flow3StorageKey("demo-townhouse"),
      serializeFlow3State(running),
    );

    render(
      <Flow3Provider projectId="demo-townhouse">
        <Probe />
      </Flow3Provider>,
    );

    expect(await screen.findByText("RUNNING")).toBeTruthy();
  });
});
