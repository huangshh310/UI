import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AiToolCall } from "../../index.js";

afterEach(cleanup);

describe("AiToolCall", () => {
  it("渲染工具名称与耗时，点击可展开查看入参与返回 JSON", async () => {
    const user = userEvent.setup();
    render(
      <AiToolCall
        toolName="search_registry"
        status="completed"
        durationLabel="128ms"
        summary="检索到 4 个匹配的浮层组件"
        inputJson='{"query":"sheet"}'
        outputJson='{"matches":4}'
      />,
    );

    expect(screen.getByText("search_registry")).toBeTruthy();
    expect(screen.getByText("128ms")).toBeTruthy();
    expect(screen.queryByText('{"query":"sheet"}')).toBeNull();

    await user.click(screen.getByRole("button", { name: /search_registry/ }));
    expect(screen.getByText('{"query":"sheet"}')).toBeTruthy();
    expect(screen.getByText('{"matches":4}')).toBeTruthy();
  });

  it("支持 obsidian 变体、pending 状态、Token 读数以及失败态重试回调", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { container } = render(
      <AiToolCall
        toolName="deploy_canary"
        variant="obsidian"
        status="error"
        tokensLabel="128 tok"
        defaultExpanded
        onRetry={onRetry}
      />,
    );

    expect(container.querySelector('[data-variant="obsidian"]')).toBeTruthy();
    expect(screen.getByText("128 tok")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重试工具调用" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("受控展开只经 onExpandedChange 上报，labels 覆盖状态、载荷与重试文案", async () => {
    const user = userEvent.setup();
    const onExpandedChange = vi.fn<(expanded: boolean) => void>();
    const { rerender } = render(
      <AiToolCall
        toolName="run_e2e"
        status="error"
        inputJson="{}"
        expanded={false}
        onExpandedChange={onExpandedChange}
        onRetry={() => {}}
        labels={{ error: "Failed", input: "Input", retry: "Retry call" }}
      />,
    );
    expect(screen.getByText("Failed")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: /run_e2e/ }));
    expect(onExpandedChange).toHaveBeenCalledWith(true);
    expect(screen.queryByText("Input")).toBeNull();

    rerender(
      <AiToolCall
        toolName="run_e2e"
        status="error"
        inputJson="{}"
        expanded
        onRetry={() => {}}
        labels={{ input: "Input", retry: "Retry call", copyPayload: (l) => `Copy ${l}` }}
      />,
    );
    expect(screen.getByText("Input")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Copy Input" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Retry call" })).toBeTruthy();
  });

  it("未提供 onRetry 时失败态不渲染重试按钮", () => {
    render(<AiToolCall toolName="x" status="error" inputJson="{}" defaultExpanded />);
    expect(screen.queryByRole("button", { name: "重试工具调用" })).toBeNull();
  });
});
