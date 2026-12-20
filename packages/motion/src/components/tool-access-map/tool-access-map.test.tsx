import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ToolAccessMap, type AccessTool, type MapAgent } from "../../index.js";

const TOOLS: AccessTool[] = [
  { id: "gh", name: "GitHub" },
  { id: "slack", name: "Slack" },
];

const AGENTS: MapAgent[] = [
  {
    id: "coder",
    name: "编码代理",
    model: "GPT-5",
    status: "running",
    task: "实现结账页面",
    tools: [
      {
        id: "gh",
        calls: [
          {
            id: "c1",
            status: "done",
            input: { repo: "app" },
            output: { ok: true },
            durationMs: 420,
          },
        ],
      },
    ],
  },
  { id: "writer", name: "文档代理", status: "done", tools: [{ id: "slack" }] },
];

afterEach(cleanup);

describe("ToolAccessMap", () => {
  it("区分有权限与无权限工具，支持切换代理、展开调用记录并改参重放", () => {
    const onReplay = vi.fn<() => void>();
    render(<ToolAccessMap agents={AGENTS} tools={TOOLS} onReplay={onReplay} />);

    expect(screen.getByRole("button", { name: /Slack/ }).hasAttribute("disabled")).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: /GitHub/ }));
    expect(screen.getByText("GitHub · 1 次调用")).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "编辑输入" }));
    fireEvent.click(screen.getByRole("button", { name: "重放调用" }));
    expect(onReplay).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("radio", { name: "文档代理" }));
    expect(screen.getByRole("button", { name: /GitHub/ }).hasAttribute("disabled")).toBe(true);
  });
});
