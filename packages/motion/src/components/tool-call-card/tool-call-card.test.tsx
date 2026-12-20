/** ToolCallCard 与 ToolCallGroup 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ToolCallCard, ToolCallGroup, type ToolCallCardData } from "../../index.js";

afterEach(cleanup);

const SEARCH: ToolCallCardData = {
  name: "search_web",
  state: "success",
  summary: "检索定价文档",
  duration: 1500,
  args: { q: "CRM" },
  result: { hits: 3 },
};

const FETCH: ToolCallCardData = {
  name: "fetch_page",
  state: "error",
  summary: "读取页面超时",
  duration: 1200,
  failure: "请求超过 8 秒未响应",
};

interface RawToolEvent {
  tool: string;
  ok: boolean;
  elapsed_ms: number;
  input: Record<string, string>;
}

const toCall = (event: RawToolEvent): ToolCallCardData => ({
  name: event.tool,
  state: event.ok ? "success" : "error",
  duration: event.elapsed_ms,
  args: event.input,
  failure: event.ok ? undefined : "调用失败",
});

describe("ToolCallCard & ToolCallGroup", () => {
  it("汇总分组调用数与失败数，展开查看参数结果并回调失败调用", async () => {
    const user = userEvent.setup();
    const onRetryCall = vi.fn<(call: ToolCallCardData) => void>();
    render(
      <ToolCallGroup defaultOpen>
        <ToolCallCard data={SEARCH} />
        <ToolCallCard data={FETCH} onRetryCall={onRetryCall} />
      </ToolCallGroup>,
    );

    expect(screen.getByText("已调用 2 个工具")).toBeDefined();
    expect(screen.getByText(/1 失败/)).toBeDefined();
    expect(screen.getByText("· 2.7s")).toBeDefined();
    expect(screen.getByText("请求超过 8 秒未响应")).toBeDefined();

    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetryCall).toHaveBeenCalledWith(FETCH);

    await user.click(screen.getByRole("button", { name: /search_web/ }));
    expect(screen.getByText(/"hits": 3/)).toBeDefined();
  });

  it("未提供 onRetryCall 时失败调用不渲染重试按钮", () => {
    render(<ToolCallCard data={FETCH} />);
    expect(screen.getByText("请求超过 8 秒未响应")).toBeDefined();
    expect(screen.queryByRole("button", { name: "重试" })).toBeNull();
  });

  it("通过 adapter 把自有事件结构转换为调用记录，分组同样按转换后的数据汇总", () => {
    render(
      <ToolCallGroup defaultOpen>
        <ToolCallCard
          data={{ tool: "read_file", ok: false, elapsed_ms: 80, input: { path: "a.ts" } }}
          adapter={toCall}
        />
      </ToolCallGroup>,
    );
    expect(screen.getByText("已调用 1 个工具")).toBeDefined();
    expect(screen.getByText("调用失败")).toBeDefined();
    expect(screen.getByText(/"path": "a.ts"/)).toBeDefined();
  });

  it("受控 open 只回调不自行切换", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn<(open: boolean) => void>();
    const { rerender } = render(
      <ToolCallCard data={SEARCH} open={false} onOpenChange={onOpenChange} />,
    );
    await user.click(screen.getByRole("button", { name: /search_web/ }));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByText(/"hits": 3/)).toBeNull();

    rerender(<ToolCallCard data={SEARCH} open onOpenChange={onOpenChange} />);
    expect(screen.getByText(/"hits": 3/)).toBeDefined();
  });

  it("空、加载与错误数据状态，错误态可重试加载", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<ToolCallCard labels={{ empty: "尚未调用工具" }} />);
    expect(screen.getByText("尚未调用工具")).toBeDefined();

    rerender(<ToolCallCard status="loading" />);
    expect(screen.getByText("加载中")).toBeDefined();

    rerender(<ToolCallCard status="error" error="记录读取失败" onRetry={onRetry} />);
    expect(screen.getByRole("alert").textContent).toContain("记录读取失败");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("labels 与 formatDuration 覆盖卡片和分组文案", () => {
    render(
      <ToolCallGroup
        defaultOpen
        formatDuration={(ms) => `${ms} ms`}
        labels={{ title: (count) => `${count} tool calls`, failed: (count) => `${count} failed` }}
      >
        <ToolCallCard
          data={{ name: "run_sql", state: "running" }}
          defaultOpen
          labels={{ running: "Running", waiting: "Waiting for result" }}
        />
        <ToolCallCard data={FETCH} formatDuration={(ms) => `${ms} ms`} />
      </ToolCallGroup>,
    );
    expect(screen.getByText("Waiting for result")).toBeDefined();
    expect(screen.getByText("· 1 failed")).toBeDefined();
    expect(screen.getByText("· 1200 ms")).toBeDefined();
  });
});
