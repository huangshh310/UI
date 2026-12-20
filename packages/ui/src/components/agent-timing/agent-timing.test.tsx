import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AgentTiming,
  type AgentTimingData,
  type AgentTimingEvent,
  type TimingSegment,
} from "../../index.js";

afterEach(cleanup);

const participants = [
  { id: "lead", name: "协调" },
  { id: "empty", name: "空行" },
  { id: "test", name: "测试" },
];

const segments: TimingSegment[] = [
  { who: "lead", state: "tool", start: 6, end: 11, label: "查找文件" },
  { who: "lead", state: "thinking", start: 0, end: 6, label: "分析问题" },
  { who: "test", state: "tool", start: 2, end: 4, label: "读配置" },
  { who: "test", state: "waiting", start: 8, end: 15, label: "确认部署" },
];

const data: AgentTimingData = {
  participants,
  segments,
  handoffs: [{ from: "lead", to: "test", at: 7, label: "交接补丁" }],
};

const button = (name: RegExp) => screen.getByRole("button", { name });

describe("AgentTiming", () => {
  it("实时游标截断未来步骤和交接，推进后保留焦点并更新等待提示", async () => {
    const user = userEvent.setup();
    const view = render(<AgentTiming data={data} now={5} />);
    expect(screen.queryByRole("button", { name: /交接补丁|查找文件/ })).toBeNull();
    await user.tab();
    expect(document.activeElement).toBe(button(/分析问题.*进行中/));
    view.rerender(<AgentTiming data={data} now={10} />);
    expect(document.activeElement).toBe(button(/分析问题.*6 秒/));
    expect(screen.getByRole("status").textContent).toContain("等待确认");
    expect(button(/协调.*测试.*交接补丁.*0:07/)).toBeTruthy();
  });

  it("按时间排序，跳过空行，按最近时间跨行，Escape 关闭卡片且只有一个 Tab 停靠点", async () => {
    const user = userEvent.setup();
    render(
      <>
        <AgentTiming data={data} />
        <button type="button">离开</button>
      </>,
    );
    await user.tab();
    await user.keyboard("{End}");
    expect(document.activeElement).toBe(button(/交接补丁/));
    await user.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(button(/查找文件/));
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(button(/交接补丁/));
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(button(/确认部署/));
    await user.keyboard("{Home}");
    expect(screen.getByRole("tooltip").textContent).toContain("读配置");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).toBeNull();
    await user.tab();
    expect(document.activeElement).toBe(button(/离开/));
  });

  it("跨小时任务支持无结束时间，忽略无效区间和未知参与者，点击回调完整事件载荷", async () => {
    const user = userEvent.setup();
    const onEventSelect = vi.fn<(event: AgentTimingEvent) => void>();
    render(
      <AgentTiming
        data={{
          participants,
          segments: [
            { id: "run-tests", who: "test", state: "tool", start: 3661, label: "运行测试" },
            { who: "lead", state: "tool", start: 100, end: 99, label: "倒置" },
            { who: "ghost", state: "thinking", start: 0, label: "未知" },
          ],
        }}
        now={3672}
        onEventSelect={onEventSelect}
      />,
    );
    expect(screen.queryByRole("button", { name: /倒置|未知/ })).toBeNull();
    const node = button(/运行测试.*1:01:01/);
    await user.click(node);
    expect(onEventSelect).toHaveBeenCalledWith(
      expect.objectContaining({
        kind: "segment",
        key: "step:run-tests",
        participant: { id: "test", name: "测试" },
      }),
    );
    expect(screen.getByRole("tooltip").textContent).toContain("11 秒");
    await user.unhover(node);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("支持通过 adapter 转换自有接口结构并覆盖 labels 与 formatValue", () => {
    interface TraceLog {
      actors: { key: string; title: string }[];
      spans: {
        id: string;
        actor: string;
        kind: "thinking" | "tool";
        from: number;
        to: number;
        name: string;
      }[];
    }
    const trace: TraceLog = {
      actors: [{ key: "planner", title: "Planner" }],
      spans: [
        { id: "s1", actor: "planner", kind: "thinking", from: 0, to: 12, name: "Draft plan" },
      ],
    };
    render(
      <AgentTiming
        title="Trace Run"
        data={trace}
        adapter={(src) => ({
          participants: src.actors.map((a) => ({ id: a.key, name: a.title })),
          segments: src.spans.map((s) => ({
            id: s.id,
            who: s.actor,
            state: s.kind,
            start: s.from,
            end: s.to,
            label: s.name,
          })),
        })}
        formatValue={(sec) => `${sec}s`}
        labels={{ thinking: "Reasoning", startedAt: (t) => `from ${t}` }}
      />,
    );
    expect(
      screen.getByRole("button", { name: /Planner.*Reasoning.*Draft plan.*from 0s/ }),
    ).toBeTruthy();
  });

  it("覆盖空态、加载态、错误态与重试回调，并在受控 selectedKey 下展示对应提示", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const onSelectedKeyChange = vi.fn<(key: string | undefined) => void>();
    const view = render(
      <AgentTiming title="构建流水线" data={{ participants: [], segments: [] }} />,
    );
    expect(screen.getByText("构建流水线")).toBeTruthy();
    expect(screen.getByText("暂无运行记录")).toBeTruthy();

    view.rerender(
      <AgentTiming title="构建流水线" status="loading" labels={{ loading: "加载轨迹中" }} />,
    );
    expect(
      view.container.querySelector("[data-slot=agent-timing]")?.getAttribute("aria-busy"),
    ).toBe("true");
    expect(screen.getByText("加载轨迹中")).toBeTruthy();

    view.rerender(
      <AgentTiming
        title="构建流水线"
        status="error"
        error="轨迹拉取失败"
        onRetry={onRetry}
        labels={{ retry: "再试一次" }}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("轨迹拉取失败");
    await user.click(screen.getByRole("button", { name: "再试一次" }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    view.rerender(
      <AgentTiming
        data={{
          participants: [{ id: "lead", name: "协调" }],
          segments: [
            { id: "step-1", who: "lead", state: "tool", start: 0, end: 5, label: "检索文档" },
          ],
        }}
        selectedKey="step:step-1"
        onSelectedKeyChange={onSelectedKeyChange}
      />,
    );
    expect(screen.getByRole("tooltip").textContent).toContain("检索文档");
    await user.click(button(/检索文档/));
    expect(onSelectedKeyChange).toHaveBeenCalledWith("step:step-1");
  });
});
