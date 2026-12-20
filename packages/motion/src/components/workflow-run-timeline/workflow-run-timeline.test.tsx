import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { WorkflowRunTimeline, type WorkflowRun } from "../../index.js";

const FROM = Date.UTC(2026, 11, 14, 0, 0);
const TO = Date.UTC(2026, 11, 18, 0, 0);
const NOW = Date.UTC(2026, 11, 16, 10, 4);

const RUNS: WorkflowRun[] = [
  {
    id: "r1",
    label: "#1283",
    subject: "Vela Freight",
    needsYou: true,
    phases: [
      {
        id: "p1",
        kind: "approval",
        label: "人工审批",
        start: Date.UTC(2026, 11, 15, 6, 0),
        end: NOW,
        status: "waiting",
      },
    ],
  },
];

afterEach(cleanup);

describe("WorkflowRunTimeline", () => {
  it("渲染运行轨道、待处理标记与当前时间标线，并支持点击回调和翻页", () => {
    const onOpen = vi.fn<(id: string) => void>();
    const onShift = vi.fn<(dir: -1 | 1) => void>();
    render(
      <WorkflowRunTimeline
        runs={RUNS}
        from={FROM}
        to={TO}
        now={NOW}
        onOpen={onOpen}
        onShift={onShift}
      />,
    );

    expect(screen.getByText("10:04")).toBeDefined();
    expect(screen.getByText("待处理")).toBeDefined();
    fireEvent.click(screen.getByRole("button", { name: /#1283/ }));
    expect(onOpen).toHaveBeenCalledWith("r1");

    fireEvent.click(screen.getByRole("button", { name: "下一时间窗" }));
    expect(onShift).toHaveBeenCalledWith(1);
  });
});
