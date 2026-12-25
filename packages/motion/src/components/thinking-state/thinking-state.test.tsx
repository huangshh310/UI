/** ThinkingState 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { act, cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ThinkingState, type ThinkingStep } from "../../index.js";

const STEPS: ThinkingStep[] = [
  {
    id: "s1",
    label: "检索团队文档",
    sources: [
      { label: "消息频道 · 团建讨论", href: "https://example.com/channel", badge: "M" },
      { label: "非法协议链接", href: "javascript:alert(1)", badge: "X" },
    ],
    moreSources: [{ label: "知识文档 · 行程草案", href: "https://example.com/doc", badge: "D" }],
  },
  { id: "s2", label: "比对航班与酒店报价" },
];

interface TraceEvent {
  seq: number;
  text: string;
}

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("ThinkingState", () => {
  it("渲染步骤与来源，校验外链协议并可折叠时间线", async () => {
    const user = userEvent.setup();
    render(<ThinkingState data={STEPS} stepMs={0} labels={{ done: "Done" }} />);

    expect(screen.getByText("Done")).toBeTruthy();
    expect(screen.getByRole("link", { name: "消息频道 · 团建讨论" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: "非法协议链接" })).toBeNull();

    await user.click(screen.getByRole("button", { name: "+1 更多" }));
    expect(screen.getByRole("link", { name: "知识文档 · 行程草案" })).toBeTruthy();

    const toggle = screen.getByRole("button", { name: /已思考/ });
    expect(toggle.getAttribute("aria-controls")).toBeTruthy();
    await user.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(toggle.getAttribute("aria-controls")).toBeNull();
    expect(screen.queryByText("比对航班与酒店报价")).toBeNull();
  });

  it("通过 adapter 转换自有结构，并按 stepMs 逐条展示后触发 onDone", () => {
    vi.useFakeTimers();
    const done: number[] = [];
    const events: TraceEvent[] = [
      { seq: 1, text: "拆解问题" },
      { seq: 2, text: "汇总答案" },
    ];
    render(
      <ThinkingState
        data={events}
        adapter={(rows: TraceEvent[]) => rows.map((r) => ({ id: String(r.seq), label: r.text }))}
        stepMs={200}
        onDone={(seconds) => done.push(seconds)}
      />,
    );
    expect(screen.getByText("拆解问题")).toBeTruthy();
    expect(screen.queryByText("汇总答案")).toBeNull();
    act(() => {
      vi.advanceTimersByTime(700);
    });
    expect(screen.getByText("汇总答案")).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(done).toHaveLength(1);
    expect(screen.getByText("思考完成")).toBeTruthy();
  });

  it("受控 expanded 只上报切换请求", async () => {
    const user = userEvent.setup();
    const calls: boolean[] = [];
    render(
      <ThinkingState
        data={STEPS}
        stepMs={0}
        expanded={false}
        onExpandedChange={(next) => calls.push(next)}
      />,
    );
    expect(screen.queryByText("检索团队文档")).toBeNull();
    await user.click(screen.getByRole("button", { name: /已思考/ }));
    expect(calls).toEqual([true]);
    expect(screen.queryByText("检索团队文档")).toBeNull();
  });

  it("空、加载与错误态保留标题栏，错误态支持重试", async () => {
    const user = userEvent.setup();
    let retried = 0;
    const { rerender, container } = render(<ThinkingState labels={{ empty: "还没有推理步骤" }} />);
    expect(screen.getByText("还没有推理步骤")).toBeTruthy();

    rerender(<ThinkingState status="loading" />);
    expect(container.firstElementChild?.getAttribute("aria-busy")).toBe("true");
    const loadingBtn = screen.getByRole("button", { name: /思考中/ });
    expect(loadingBtn).toBeTruthy();
    expect(loadingBtn.getAttribute("aria-controls")).toBeNull();

    rerender(<ThinkingState status="error" error="推理服务超时" onRetry={() => retried++} />);
    expect(screen.getByRole("alert").textContent).toContain("推理服务超时");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(retried).toBe(1);
  });

  it("支持 minimal 极简微光标签形态、自定义文案、可选点阵计时与完成态切换", () => {
    const { rerender, container } = render(<ThinkingState variant="minimal" />);
    const root = container.querySelector('[data-slot="thinking-state"]');
    const status = screen.getByRole("status");
    expect(root?.getAttribute("data-variant")).toBe("minimal");
    expect(root?.getAttribute("data-finished")).toBe("false");
    expect(status.textContent).toBe("思考中");
    const shimmer = container.querySelector('[data-slot="thinking-state-shimmer"]');
    expect(shimmer?.getAttribute("data-shimmer")).toBe("true");
    expect(shimmer?.className).toContain("bg-clip-text");

    rerender(<ThinkingState variant="minimal" label="正在组织回答" showIndicator />);
    expect(screen.getByRole("status").textContent).toBe("正在组织回答");
    expect(screen.getByRole("status").querySelectorAll(":scope > span").length).toBe(2);

    rerender(<ThinkingState variant="minimal" done showElapsed />);
    expect(
      container.querySelector('[data-slot="thinking-state"]')?.getAttribute("data-finished"),
    ).toBe("true");
    expect(screen.getByRole("status").textContent).toContain("已思考");
    expect(
      container.querySelector('[data-slot="thinking-state-shimmer"]')?.getAttribute("data-shimmer"),
    ).toBe("false");
  });
});
