import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import {
  CriticalPath,
  type CriticalPathData,
  type CriticalSpan,
  type CriticalWhatIf,
} from "../../index.js";

afterEach(cleanup);
const lanes = [
  { id: "a", name: "Writer" },
  { id: "b", name: "Tester" },
];
const spans: CriticalSpan[] = [
  { id: "plan", name: "plan", lane: "a", kind: "agent", duration: 1000 },
  { id: "tests", name: "tests", lane: "b", kind: "tool", duration: 20400, deps: ["plan"] },
  {
    id: "translate",
    name: "translate",
    lane: "a",
    kind: "llm",
    duration: 22000,
    detail: "Three languages",
  },
  {
    id: "ship",
    name: "ship",
    lane: "a",
    kind: "tool",
    start: 25000,
    duration: 1000,
    deps: ["translate", "tests"],
  },
];

function setup() {
  const changes: CriticalWhatIf[] = [];
  const user = userEvent.setup();
  render(<CriticalPath data={{ lanes, spans }} onEditsChange={(value) => changes.push(value)} />);
  return { user, changes };
}

describe("CriticalPath", () => {
  it("并行分支切换后保留合流前的等待，复位后恢复焦点与原始路径", async () => {
    const { user, changes } = setup();
    await user.tab();
    await user.keyboard("{ArrowRight}{Shift>}{ArrowLeft>4/}{/Shift}");
    expect(changes.at(-1)).toMatchObject({
      durations: { translate: 20000 },
      baseEnd: 26000,
      end: 24400,
      critical: ["plan", "tests", "ship"],
    });
    const translate = screen.getByRole("button", {
      name: /translate, Writer, 20 s, was 22 s, 0.4 s slack/,
    });
    expect(document.activeElement).toBe(translate);
    expect(screen.getByRole("status").textContent).toContain("Run ends 1.6 s earlier");
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(changes.at(-1)).toEqual({
      durations: {},
      lanes: {},
      end: 26000,
      baseEnd: 26000,
      critical: ["plan", "translate", "ship"],
    });
    expect(document.activeElement).toBe(translate);
  });

  it("在目标泳道串行执行，保留详情焦点并支持键盘复位", async () => {
    const { user, changes } = setup();
    await user.tab();
    await user.keyboard("{End}{Home}{ArrowRight}{Enter}");
    expect(screen.getByText("Three languages")).toBeTruthy();
    await user.keyboard("{Escape}{Alt>}{ArrowDown}{/Alt}");
    expect(screen.queryByText("Three languages")).toBeNull();
    expect(changes.at(-1)).toMatchObject({ lanes: { translate: "b" }, end: 46400 });
    expect(document.activeElement?.getAttribute("aria-label")).toContain("translate, Tester");
    await user.keyboard("r{ArrowDown}");
    expect(document.activeElement?.getAttribute("aria-label")).toContain("tests, Tester");
    await user.tab();
    expect(document.activeElement).toBe(document.body);
  });

  it("忽略未知依赖和环路，乱序输入仍按依赖排程，更新数据后清除过期编辑", async () => {
    const user = userEvent.setup();
    const data: CriticalSpan[] = [{ ...spans[1]!, deps: ["missing", "plan", "tests"] }, spans[0]!];
    const view = render(
      <CriticalPath data={{ lanes, spans: data }} step={100} formatDuration={(ms) => `${ms}ms`} />,
    );
    const plan = screen.getByRole("button", { name: /plan, Writer/ });
    plan.focus();
    await user.keyboard("{Shift>}{ArrowRight}{/Shift}");
    expect(screen.getByText(/of 21500ms/)).toBeTruthy();
    view.rerender(<CriticalPath data={{ lanes, spans: [{ ...spans[0]!, duration: 4000 }] }} />);
    expect(
      screen.getByRole("button", { name: /plan, Writer, 4 s, on the critical path/ }),
    ).toBeTruthy();
  });

  it("受控 edits：交互只回调推演结果，由外部决定是否采纳", async () => {
    const user = userEvent.setup();
    const changes: CriticalWhatIf[] = [];
    const view = render(
      <CriticalPath
        data={{ lanes, spans }}
        edits={{ durations: { translate: 20000 }, lanes: {} }}
        onEditsChange={(value) => changes.push(value)}
      />,
    );
    expect(screen.getByRole("button", { name: /translate, Writer, 20 s, was 22 s/ })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(changes.at(-1)).toMatchObject({ durations: {}, end: 26000 });
    expect(screen.getByRole("button", { name: /translate, Writer, 20 s/ })).toBeTruthy();
    view.rerender(
      <CriticalPath data={{ lanes, spans }} edits={changes.at(-1)} onEditsChange={() => {}} />,
    );
    expect(screen.getByRole("button", { name: /translate, Writer, 22 s/ })).toBeTruthy();
  });

  it("通过 adapter 转换自有数据，文案可经 labels 覆盖", () => {
    interface Trace {
      agents: string[];
      steps: { key: string; owner: string; ms: number }[];
    }
    render(
      <CriticalPath
        data={{ agents: ["主控"], steps: [{ key: "s1", owner: "主控", ms: 3000 }] }}
        adapter={(source: Trace): CriticalPathData => ({
          lanes: source.agents.map((name) => ({ id: name, name })),
          spans: source.steps.map((step) => ({
            id: step.key,
            name: step.key,
            lane: step.owner,
            kind: "agent",
            duration: step.ms,
          })),
        })}
        labels={{ reset: "复位", onCriticalPath: "位于关键路径" }}
      />,
    );
    expect(screen.getByRole("button", { name: "s1, 主控, 3 s, 位于关键路径" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "复位" })).toBeTruthy();
  });

  it("缺少数据时展示空态，加载态 aria-busy，错误态可重试且标题保持可见", async () => {
    const user = userEvent.setup();
    let retried = 0;
    const view = render(<CriticalPath title="发布" labels={{ empty: "暂无任务" }} />);
    expect(screen.getByText("暂无任务")).toBeTruthy();
    expect(screen.getByText("发布")).toBeTruthy();
    view.rerender(<CriticalPath title="发布" status="loading" />);
    expect(view.container.querySelector('[aria-busy="true"]')).not.toBeNull();
    view.rerender(
      <CriticalPath title="发布" status="error" error="追踪服务超时" onRetry={() => retried++} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("追踪服务超时");
    await user.click(screen.getByRole("button", { name: "Retry" }));
    expect(retried).toBe(1);
    expect(screen.getByText("发布")).toBeTruthy();
  });
});
