import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AiReasoning, type AiReasoningStep } from "../../index.js";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const STEPS: AiReasoningStep[] = [
  { id: "a", title: "检索发布清单", tag: "search", duration: "0.4s" },
  { id: "b", title: "比对回归测试结果", detail: "全部 128 项通过。" },
];

const STREAM_STEPS: AiReasoningStep[] = [
  { id: "1", title: "定位鉴权中间件中的令牌校验入口。" },
  { id: "2", title: "检查算法白名单，确认是否拒绝 none 与弱签名算法。" },
  { id: "3", title: "追踪签名密钥加载路径，确保不写入日志或返回客户端。" },
];

const TOOL_STEPS: AiReasoningStep[] = [
  {
    id: "t1",
    icon: "search",
    title: "检索文档",
    runningDetail: "jwt alg none 攻击",
    detail: "7 条结果",
    durationMs: 400,
    duration: "0.4s",
  },
  {
    id: "t2",
    icon: "terminal",
    title: "运行测试",
    runningDetail: "pnpm test auth",
    detail: "2 项失败",
    durationMs: 500,
    duration: "0.5s",
    status: "failed",
  },
];

const SOURCE_STEPS: AiReasoningStep[] = [
  {
    id: "s1",
    title: "JWT 安全实践清单",
    domain: "owasp.example",
    href: "https://owasp.example/jwt",
  },
  {
    id: "s2",
    title: "RFC 8725 最佳当前实践",
    domain: "rfc.example",
    href: "https://rfc.example/8725",
  },
  { id: "s3", title: "算法混淆攻击分析", domain: "sec.example", href: "javascript:alert(1)" },
  { id: "s4", title: "验签中间件源码", domain: "git.example", href: "https://git.example/auth" },
  { id: "s5", title: "回归测试指南", domain: "docs.example", href: "https://docs.example/test" },
];

interface TraceEvent {
  seq: number;
  label: string;
  ms: number;
}

describe("AiReasoning", () => {
  it("渲染使用者提供的步骤，点击顶栏折叠或展开明细", async () => {
    const user = userEvent.setup();
    const history: boolean[] = [];
    render(
      <AiReasoning
        data={STEPS}
        duration="1.2s"
        defaultExpanded
        onExpandedChange={(next) => history.push(next)}
      />,
    );

    expect(screen.getByText("检索发布清单")).toBeTruthy();
    expect(screen.getByText("1.2s · 2 步")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /已完成深度推理/ }));
    expect(history).toEqual([false]);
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
    let retries = 0;
    const { container, rerender } = render(<AiReasoning status="loading" phase="thinking" />);
    expect(container.querySelector('[data-slot="ai-reasoning"]')?.getAttribute("aria-busy")).toBe(
      "true",
    );
    expect(screen.getByRole("button", { name: /正在深度推理/ })).toBeTruthy();

    rerender(<AiReasoning status="error" error="推理服务超时" onRetry={() => (retries += 1)} />);
    expect(screen.getByRole("alert").textContent).toContain("推理服务超时");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(retries).toBe(1);
  });

  it("collapsible 形态支持 delays 逐条揭示、完成后 360ms 自动折叠与手动展开切换", () => {
    vi.useFakeTimers();
    const doneSeconds: number[] = [];
    const { container } = render(
      <AiReasoning
        variant="collapsible"
        data={STREAM_STEPS}
        delays={[300, 400, 500]}
        collapseOnDone
        onDone={(sec) => doneSeconds.push(sec)}
      />,
    );
    const trigger = screen.getByRole("button", { name: /思考中/ });
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText(STREAM_STEPS[0]!.title)).toBeTruthy();
    expect(screen.queryByText(STREAM_STEPS[1]!.title)).toBeNull();

    // 推演中点击顶栏不折叠
    act(() => {
      trigger.click();
    });
    expect(trigger.getAttribute("aria-expanded")).toBe("true");

    act(() => {
      vi.advanceTimersByTime(900);
    });
    expect(screen.getByText(STREAM_STEPS[2]!.title)).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(360);
    });
    expect(doneSeconds).toEqual([1]);
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(container.querySelector('[data-slot="ai-reasoning"]')?.getAttribute("data-phase")).toBe(
      "completed",
    );
    expect(screen.getByText("已思考")).toBeTruthy();

    act(() => {
      trigger.click();
    });
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
  });

  it("tools 形态按序推进工具运行与失败态，并在完成后折叠为工具总数摘要", () => {
    vi.useFakeTimers();
    render(<AiReasoning variant="tools" data={TOOL_STEPS} collapseOnDone />);

    expect(screen.getByText("执行工具中…")).toBeTruthy();
    expect(screen.getByText("jwt alg none 攻击")).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(screen.getByText("7 条结果")).toBeTruthy();
    expect(screen.getByText("pnpm test auth")).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(500 + 360);
    });
    const trigger = screen.getByRole("button", { name: /已调用 2 个工具/ });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");

    act(() => {
      trigger.click();
    });
    expect(screen.getByText("2 项失败")).toBeTruthy();
    const failedRow = screen.getByText("运行测试").closest('[data-slot="ai-reasoning-tool-step"]');
    expect(failedRow?.getAttribute("data-status")).toBe("failed");
  });

  it("ticker 与 timer 形态进行中展示单行轮播/实时秒数，完成后可展开推理轨迹", () => {
    vi.useFakeTimers();
    const { unmount } = render(<AiReasoning variant="ticker" data={STREAM_STEPS} stepMs={300} />);
    expect(screen.getByText(STREAM_STEPS[0]!.title)).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(screen.getByText(STREAM_STEPS[1]!.title)).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(300 + 360);
    });
    const tickerTrigger = screen.getByRole("button", { name: /已思考/ });
    act(() => {
      tickerTrigger.click();
    });
    expect(screen.getByRole("list", { name: "推理轨迹列表" })).toBeTruthy();
    unmount();

    render(<AiReasoning variant="timer" data={STREAM_STEPS} delays={[1000, 1000, 1000]} />);
    expect(screen.getByText("思考中")).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(1100);
    });
    expect(screen.getByText("1")).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    const timerTrigger = screen.getByRole("button", { name: /已思考/ });
    act(() => {
      timerTrigger.click();
    });
    expect(screen.getByText(STREAM_STEPS[2]!.title)).toBeTruthy();
  });

  it("sources 形态展示 4+N 溢出徽标，过滤非法外链协议并支持展开来源清单", () => {
    vi.useFakeTimers();
    render(<AiReasoning variant="sources" data={SOURCE_STEPS} stepMs={200} />);
    expect(screen.getByText("正在检索来源…")).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(200 * 4 + 360);
    });
    const trigger = screen.getByRole("button", { name: /已找到 5 条来源/ });
    expect(trigger.textContent).toContain("+1");

    act(() => {
      trigger.click();
    });
    const safeLink = screen.getByRole("link", { name: /JWT 安全实践清单/ });
    expect(safeLink.getAttribute("href")).toBe("https://owasp.example/jwt");
    // 拦截 javascript: 危险协议，不渲染为可点击链接
    expect(screen.queryByRole("link", { name: /算法混淆攻击分析/ })).toBeNull();
    expect(screen.getByText("算法混淆攻击分析")).toBeTruthy();
  });
});
