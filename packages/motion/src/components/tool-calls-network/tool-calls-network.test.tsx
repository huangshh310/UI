import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ToolCallsNetwork } from "./index.js";
import type { NetworkCall } from "./index.js";

afterEach(cleanup);

const CALLS: readonly NetworkCall[] = [
  {
    id: "c1",
    name: "claude-sonnet-4",
    kind: "llm",
    status: "done",
    agent: "planner",
    start: 0,
    end: 1420,
    tokensIn: 3200,
    tokensOut: 640,
    phases: { queued: 40, waiting: 310 },
    request: { model: "claude-sonnet-4", temperature: 0.2 },
    response: { finishReason: "tool_use" },
  },
  {
    id: "c2",
    name: "search_docs",
    kind: "tool",
    status: "failed",
    agent: "retriever",
    start: 1450,
    end: 2100,
    bytes: 2048,
    code: "429",
    error: "Rate limit exceeded",
    retries: [{ start: 1600, duration: 220, code: "429", error: "Too Many Requests" }],
  },
];

describe("ToolCallsNetwork", () => {
  it("支持类型筛选、搜索并展开请求与重试详情抽屉", () => {
    const onOpenChange = vi.fn<(id: string | null) => void>();

    render(
      <ToolCallsNetwork
        agents={[
          { id: "planner", name: "规划器" },
          { id: "retriever", name: "检索器" },
        ]}
        calls={CALLS}
        live
        onOpenChange={onOpenChange}
        title="调用网络"
      />,
    );

    expect(screen.getByText("2 次调用")).toBeDefined();
    expect(screen.getByText("1 失败")).toBeDefined();

    fireEvent.click(screen.getByRole("radio", { name: /错误/ }));
    expect(screen.queryByText("claude-sonnet-4")).toBeNull();
    expect(screen.getByText("search_docs")).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: /search_docs/ }));
    expect(onOpenChange).toHaveBeenCalledWith("c2");

    fireEvent.click(screen.getByRole("button", { name: /重试/ }));
    expect(screen.getByText(/Too Many Requests/)).toBeDefined();
  });
});
