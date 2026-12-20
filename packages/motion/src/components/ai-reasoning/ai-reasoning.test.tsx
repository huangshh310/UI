import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AiReasoning, type AiReasoningStep } from "../../index.js";

afterEach(cleanup);

const STEPS: AiReasoningStep[] = [
  { id: "a", title: "检索发布清单", tag: "search", duration: "0.4s" },
  { id: "b", title: "比对回归测试结果", detail: "全部 128 项通过。" },
];

interface TraceEvent {
  seq: number;
  label: string;
  ms: number;
}

describe("AiReasoning", () => {
  it("渲染使用者提供的步骤，点击顶栏折叠或展开明细", async () => {
    const user = userEvent.setup();
    const onExpandedChange = vi.fn<(expanded: boolean) => void>();
    render(
      <AiReasoning
        data={STEPS}
        duration="1.2s"
        defaultExpanded
        onExpandedChange={onExpandedChange}
      />,
    );

    expect(screen.getByText("检索发布清单")).toBeTruthy();
    expect(screen.getByText("1.2s · 2 步")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /已完成深度推理/ }));
    expect(onExpandedChange).toHaveBeenCalledWith(false);
    await waitFor(() => {
      expect(screen.queryByText("全部 128 项通过。")).toBeNull();
    });
  });

  it("通过 adapter 把自有结构转换为步骤", () => {
    const events: TraceEvent[] = [
      { seq: 1, label: "解析需求", ms: 320 },
      { seq: 2, label: "生成方案", ms: 910 },
    ];
    render(
      <AiReasoning
        data={events}
        adapter={(rows: TraceEvent[]) =>
          rows.map((row) => ({
            id: String(row.seq),
            title: row.label,
            duration: `${row.ms}ms`,
          }))
        }
      />,
    );
    expect(screen.getByText("生成方案")).toBeTruthy();
    expect(screen.getByText("910ms")).toBeTruthy();
  });

  it("缺少步骤时展示空态且不内置示例数据，状态文案可经 labels 覆盖", () => {
    render(<AiReasoning labels={{ empty: "模型未返回推理过程", completed: "Done" }} />);
    expect(screen.getByText("模型未返回推理过程")).toBeTruthy();
    expect(screen.getByRole("button", { name: /Done/ })).toBeTruthy();
    expect(screen.queryByText(/步/)).toBeNull();
  });

  it("加载态标记 aria-busy，错误态以 role=alert 呈现并可重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { container, rerender } = render(<AiReasoning status="loading" phase="thinking" />);
    expect(container.querySelector('[data-slot="ai-reasoning"]')?.getAttribute("aria-busy")).toBe(
      "true",
    );
    expect(screen.getByRole("button", { name: /正在深度推理/ })).toBeTruthy();

    rerender(<AiReasoning status="error" error="推理服务超时" onRetry={onRetry} />);
    expect(screen.getByRole("alert").textContent).toContain("推理服务超时");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("受控 expanded 只回调不自行切换，支持 ghost 变体与 tokens 读数", async () => {
    const user = userEvent.setup();
    const onExpandedChange = vi.fn<(expanded: boolean) => void>();
    const { container } = render(
      <AiReasoning
        data={STEPS}
        phase="thinking"
        variant="ghost"
        title="深度推理分析中…"
        tokens="486 tok"
        expanded
        onExpandedChange={onExpandedChange}
      />,
    );
    const root = container.querySelector('[data-slot="ai-reasoning"]');
    expect(root?.getAttribute("data-variant")).toBe("ghost");
    expect(root?.getAttribute("data-phase")).toBe("thinking");
    expect(screen.getByText("486 tok")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /深度推理分析中/ }));
    expect(onExpandedChange).toHaveBeenCalledWith(false);
    expect(screen.getByText("检索发布清单")).toBeTruthy();
  });
});
