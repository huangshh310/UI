/**
 * PromptQueue 行为规约：验证数据渲染、adapter 转换、状态视图、折叠/暂停受控与非受控、事件载荷与 labels 覆盖。
 */
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PromptQueue, type PromptQueueItem } from "../../index.js";

afterEach(cleanup);

const ITEMS: PromptQueueItem[] = [
  { id: "q1", content: "补充深色主题下的边框对比度数据", priority: "high" },
  { id: "q2", content: "导出对应的 Vitest 测试用例", meta: "1 个附件" },
];

interface RawTask {
  task_id: string;
  prompt: string;
  urgent: boolean;
  tag?: string;
}

describe("PromptQueue", () => {
  it("缺失数据时进入空态并保留页头，hideWhenEmpty 时隐藏容器", () => {
    const { rerender, container } = render(<PromptQueue data={[]} />);
    expect(screen.getByText("0 条待发送")).toBeTruthy();
    expect(screen.getByText("当前暂无待发送消息")).toBeTruthy();

    rerender(<PromptQueue data={[]} hideWhenEmpty />);
    expect(container.firstChild).toBeNull();
  });

  it("支持加载态与错误态及 onRetry 回调", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(<PromptQueue status="loading" />);
    const root = document.querySelector('[data-slot="prompt-queue"]');
    expect(root?.getAttribute("aria-busy")).toBe("true");
    expect(root?.getAttribute("data-status")).toBe("loading");

    rerender(<PromptQueue status="error" error="队列同步失败" onRetry={onRetry} />);
    expect(screen.getByRole("alert").textContent).toContain("队列同步失败");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("支持 adapter 将业务数据转换为 PromptQueueItem 列表", () => {
    const raw: RawTask[] = [
      { task_id: "t1", prompt: "汇总本轮改动", urgent: true, tag: "优先队列" },
    ];
    render(
      <PromptQueue
        data={raw}
        adapter={(list: RawTask[]) =>
          list.map((row) => ({
            id: row.task_id,
            content: row.prompt,
            priority: row.urgent ? "high" : "normal",
            meta: row.tag,
          }))
        }
      />,
    );
    expect(screen.getByText("1 条待发送")).toBeTruthy();
    expect(screen.getByText("汇总本轮改动")).toBeTruthy();
    expect(screen.getByText("优先队列")).toBeTruthy();
  });

  it("展示排队条数并触发立即插队发送、编辑回填、移除与折叠收起", async () => {
    const user = userEvent.setup();
    const onSendNow = vi.fn<(item: PromptQueueItem) => void>();
    const onEdit = vi.fn<(item: PromptQueueItem) => void>();
    const onRemove = vi.fn<(id: string) => void>();

    render(
      <PromptQueue
        data={ITEMS}
        variant="glass"
        onSendNow={onSendNow}
        onEdit={onEdit}
        onRemove={onRemove}
      />,
    );

    expect(screen.getByText(/2 条待发送/)).toBeTruthy();
    expect(screen.getByText("优先")).toBeTruthy();
    expect(document.querySelector('[data-slot="prompt-queue"]')?.getAttribute("data-variant")).toBe(
      "glass",
    );

    await user.click(screen.getAllByRole("button", { name: /立即插队发送/ })[0]!);
    expect(onSendNow).toHaveBeenCalledWith(ITEMS[0]);

    await user.click(screen.getAllByRole("button", { name: /编辑待发消息/ })[0]!);
    expect(onEdit).toHaveBeenCalledWith(ITEMS[0]);

    await user.click(screen.getAllByRole("button", { name: /移除待发消息/ })[1]!);
    expect(onRemove).toHaveBeenCalledWith("q2");

    await user.click(screen.getByRole("button", { name: /条待发送/ }));
    await waitFor(() => {
      expect(screen.queryByText("补充深色主题下的边框对比度数据")).toBeNull();
    });
  });

  it("支持受控与非受控的展开/暂停状态，以及 labels 覆盖与清空回调", async () => {
    const user = userEvent.setup();
    const onExpandedChange = vi.fn<(expanded: boolean) => void>();
    const onPausedChange = vi.fn<(paused: boolean) => void>();
    const onClearAll = vi.fn<() => void>();

    render(
      <PromptQueue
        data={ITEMS}
        expanded={true}
        onExpandedChange={onExpandedChange}
        paused={true}
        onPausedChange={onPausedChange}
        onClearAll={onClearAll}
        labels={{
          count: (n) => `${n} queued`,
          resume: "Resume",
          clearAll: "Clear",
          priorityHigh: "Urgent",
        }}
      />,
    );

    expect(screen.getByText("2 queued")).toBeTruthy();
    expect(screen.getByText("Urgent")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /2 queued/ }));
    expect(onExpandedChange).toHaveBeenCalledWith(false);
    expect(screen.getByText("补充深色主题下的边框对比度数据")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Resume" }));
    expect(onPausedChange).toHaveBeenCalledWith(false);

    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(onClearAll).toHaveBeenCalledTimes(1);
  });
});
