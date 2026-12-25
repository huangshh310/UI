import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  MultiAgentRun,
  type MultiAgentRunData,
  type MultiAgentRunGroup,
  type MultiAgentSubagent,
  type MultiAgentSubagentState,
} from "../../index.js";

afterEach(cleanup);

const makeSub = (
  id: string,
  name: string,
  task: string,
  state: MultiAgentSubagentState,
): MultiAgentSubagent => ({ id, agent: { id, name }, task, state });

const SPRING_RUNS: readonly MultiAgentRunGroup[] = [
  {
    id: "pricing",
    title: "定价页改版",
    lead: { id: "lead-plan", name: "规划主控", mark: "prism" },
    result: "新版三档方案与对比表已同步至预发布环境",
    subagents: [
      makeSub("p1", "检索专员", "汇总近两季套餐转化率与客户反馈", "done"),
      makeSub("p2", "前端专员", "重构年付切换开关与阶梯计价卡片", "done"),
      makeSub("p3", "核验专员", "校验移动端断点与对比度达标情况", "done"),
    ],
  },
  {
    id: "email",
    title: "发布通知邮件",
    lead: { id: "lead-copy", name: "文案主控", mark: "spark" },
    result: "中英文三版通知邮件已通过送达率检查",
    subagents: [
      makeSub("e1", "脚本专员", "起草重点新功能亮点与升级路径说明", "done"),
      makeSub("e2", "翻译专员", "完成双语版本校对与术语一致性核查", "done"),
      makeSub("e3", "核验专员", "抽检退订链接与主流客户端排版渲染", "done"),
    ],
  },
  {
    id: "video",
    title: "产品演示短片",
    lead: { id: "lead-vis", name: "视觉主控", mark: "orbit" },
    result: "90 秒横竖屏成片与字幕轨导出完成",
    subagents: [
      makeSub("v1", "脚本专员", "拆解五个核心场景分镜与旁白节奏", "done"),
      makeSub("v2", "前端专员", "录制高帧率交互演示并裁剪等待帧", "done"),
      makeSub("v3", "剪辑专员", "合成转场配乐与高对比度双语字幕", "working"),
      makeSub("v4", "核验专员", "复核导出码率与封面缩略图清晰度", "queued"),
    ],
  },
  {
    id: "bugs",
    title: "缺陷清零巡检",
    lead: { id: "lead-qa", name: "巡检主控", mark: "hex" },
    result: "已修复 9 个阻塞缺陷，剩余 2 项待人工确认",
    subagents: [
      makeSub("b1", "日志专员", "复现发布清单中的高优先级异常", "done"),
      makeSub("b2", "前端专员", "修复结算页优惠码边界校验问题", "working"),
      makeSub("b3", "核验专员", "比对关键页面基线截图回归差异", "queued"),
      makeSub("b4", "检索专员", "检索近 24 小时网关错误日志峰值", "queued"),
    ],
  },
  {
    id: "social",
    title: "社媒发布排期",
    lead: { id: "lead-ops", name: "运营主控", mark: "compass" },
    result: "发布周 12 条多渠道动态已全部排期就绪",
    subagents: [
      makeSub("o1", "检索专员", "测算各技术社区互动高峰发布窗口", "queued"),
      makeSub("o2", "脚本专员", "撰写长图文与短帖多版本发布文案", "queued"),
      makeSub("o3", "剪辑专员", "生成适配各平台比例的功能预览图", "queued"),
    ],
  },
];

const SPRING_DATA: MultiAgentRunData = {
  goal: "春季版本发布",
  runs: SPRING_RUNS,
  elapsed: "13.1s",
  stats: [
    { id: "finished", label: "已完成", value: "9/17", icon: "check" },
    { id: "tokens", label: "用量", value: "44.5k", icon: "tokens" },
  ],
};

interface ExternalPipelinePayload {
  objective: string;
  durationText: string;
  consumedTokens: string;
  phase: "running" | "done" | "stopped";
  teams: readonly {
    key: string;
    heading: string;
    captain: string;
    summaryText: string;
    workers: readonly { uid: string; role: string; action: string; status: "done" | "working" }[];
  }[];
}

describe("MultiAgentRun", () => {
  it("渲染顶栏目标、主/子智能体统计、运行态胶囊以及 5 组主智能体与 17 个子智能体", () => {
    const { container } = render(<MultiAgentRun data={SPRING_DATA} />);

    expect(screen.getByRole("heading", { level: 3, name: "春季版本发布" })).toBeTruthy();
    expect(screen.getByText("5 个主智能体 · 17 个子智能体")).toBeTruthy();

    const pill = container.querySelector('[data-slot="mar-pill"]');
    expect(pill?.getAttribute("data-pill-state")).toBe("running");
    expect(pill?.textContent).toContain("2 个执行中");

    expect(container.querySelectorAll('[data-slot="mar-group"]')).toHaveLength(5);
    expect(container.querySelectorAll('[data-slot="mar-sub-row"]')).toHaveLength(17);
    expect(screen.getByText("定价页改版")).toBeTruthy();
    expect(screen.getByText("社媒发布排期")).toBeTruthy();
    expect(screen.getByText("新版三档方案与对比表已同步至预发布环境")).toBeTruthy();
    expect(screen.getByText("视觉主控 带领 4 个子智能体")).toBeTruthy();
    expect(screen.getByText("13.1s")).toBeTruthy();
    expect(screen.getByText("44.5k")).toBeTruthy();
  });

  it("空 runs 时展示「拆解任务中」初始规划行与顶栏规划胶囊", () => {
    const { container } = render(<MultiAgentRun goal="春季版本发布" runs={[]} elapsed="0.4s" />);

    expect(screen.getByText("暂无智能体")).toBeTruthy();
    expect(container.querySelector('[data-slot="mar-pill"]')?.getAttribute("data-pill-state")).toBe(
      "planning",
    );
    const planningRow = container.querySelector('[data-slot="mar-planning-row"]');
    expect(planningRow).toBeTruthy();
    expect(planningRow?.textContent).toContain("拆解任务中");
  });

  it("点击主分组头切换折叠与展开状态并更新 aria-expanded，固定高度滚动容器可聚焦", async () => {
    const { container } = render(<MultiAgentRun data={SPRING_DATA} height={280} />);

    const scrollEl = container.querySelector<HTMLElement>('[data-slot="mar-scroll"]');
    expect(scrollEl?.getAttribute("tabindex")).toBe("0");
    expect(scrollEl?.style.height).toBe("280px");

    const trigger = screen.getByRole("button", { name: "折叠 定价页改版 子智能体列表" });
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText("汇总近两季套餐转化率与客户反馈")).toBeTruthy();

    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    await waitFor(() => {
      expect(screen.queryByText("汇总近两季套餐转化率与客户反馈")).toBeNull();
    });

    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText("汇总近两季套餐转化率与客户反馈")).toBeTruthy();
  });

  it('点击「停止」触发回调，切换 state="stopped" 显示停止方块图标与「重新运行」按钮', () => {
    let stopCount = 0;
    let restartCount = 0;
    const onStop = () => {
      stopCount += 1;
    };
    const onRestart = () => {
      restartCount += 1;
    };
    const { container, rerender } = render(
      <MultiAgentRun data={SPRING_DATA} onStop={onStop} onRestart={onRestart} />,
    );

    fireEvent.click(screen.getByRole("button", { name: "停止" }));
    expect(stopCount).toBe(1);

    rerender(
      <MultiAgentRun data={SPRING_DATA} state="stopped" onStop={onStop} onRestart={onRestart} />,
    );

    expect(container.querySelector('[data-slot="mar-pill"]')?.textContent).toBe("已停止");
    expect(container.querySelectorAll('[data-slot="mar-status-stopped"]').length).toBeGreaterThan(
      0,
    );

    fireEvent.click(screen.getByRole("button", { name: "重新运行" }));
    expect(restartCount).toBe(1);
  });

  it("支持通过 adapter 映射外部数据，并正确渲染加载、空态与错误重试视图", () => {
    let retries = 0;
    const payload: ExternalPipelinePayload = {
      objective: "灰度发布核验",
      durationText: "6.4s",
      consumedTokens: "18.2k",
      phase: "done",
      teams: [
        {
          key: "t-check",
          heading: "核心链路冒烟",
          captain: "巡检主控",
          summaryText: "6 条核心业务链路全部通过冒烟核验",
          workers: [
            { uid: "w1", role: "日志专员", action: "核对网关错误率指标", status: "done" },
            { uid: "w2", role: "核验专员", action: "校验订单回调幂等性", status: "done" },
          ],
        },
      ],
    };

    const { rerender } = render(
      <MultiAgentRun
        data={payload}
        adapter={(src) => ({
          goal: src.objective,
          elapsed: src.durationText,
          state: src.phase,
          stats: [{ id: "tok", label: "用量", value: src.consumedTokens, icon: "tokens" }],
          runs: src.teams.map((team) => ({
            id: team.key,
            title: team.heading,
            lead: { name: team.captain },
            result: team.summaryText,
            subagents: team.workers.map((w) => ({
              id: w.uid,
              agent: { name: w.role },
              task: w.action,
              state: w.status,
            })),
          })),
        })}
      />,
    );

    expect(screen.getByRole("heading", { level: 3, name: "灰度发布核验" })).toBeTruthy();
    expect(screen.getByText("已完成")).toBeTruthy();
    expect(screen.getByText("6 条核心业务链路全部通过冒烟核验")).toBeTruthy();

    rerender(<MultiAgentRun />);
    expect(screen.getByText("暂无执行任务")).toBeTruthy();

    rerender(<MultiAgentRun status="loading" />);
    expect(screen.getByText("加载中")).toBeTruthy();

    rerender(
      <MultiAgentRun
        status="error"
        error="多智能体调度流已断开"
        onRetry={() => {
          retries += 1;
        }}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("多智能体调度流已断开");
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(retries).toBe(1);
  });
});
