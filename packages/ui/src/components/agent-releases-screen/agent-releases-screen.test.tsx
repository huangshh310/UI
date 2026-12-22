import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AgentReleasesScreen,
  type AgentReleaseGate,
  type AgentReleaseGateAction,
  type AgentReleaseRecord,
  type AgentReleasesData,
  type AgentReleaseStage,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_RELEASES_DATA: AgentReleasesData = {
  title: "智能体灰度发布与版本对比台",
  subtitle: "按阶段放量验证指标与发布门禁，实时核对 Prompt 变更",
  agentName: "售后工单协作智能体",
  releases: [
    {
      id: "rel-240",
      version: "v2.4.0-rc2",
      baselineVersion: "v2.3.8",
      summary: "收敛退款政策检索提示词并下调工具重试预算",
      author: "林清晏",
      createdAt: "2026-12-22 10:15",
      status: "blocked",
      currentStageIndex: 0,
      stages: [
        { id: "st-10", label: "10% 灰度", trafficPercent: 10, state: "active" },
        { id: "st-50", label: "50% 放量", trafficPercent: 50, state: "pending" },
        { id: "st-100", label: "100% 全量", trafficPercent: 100, state: "pending" },
      ],
      metrics: [
        {
          id: "m-success",
          key: "success_rate",
          label: "任务成功率",
          unit: "%",
          baselineValue: 96.2,
          candidateValue: 98.1,
          higherIsBetter: true,
        },
        {
          id: "m-latency",
          key: "latency",
          label: "P95 延迟",
          unit: "ms",
          baselineValue: 1420,
          candidateValue: 1180,
          higherIsBetter: false,
        },
        {
          id: "m-cost",
          key: "cost",
          label: "单次平均成本",
          unit: " 分",
          baselineValue: 4.8,
          candidateValue: 3.9,
          higherIsBetter: false,
        },
        {
          id: "m-intercept",
          key: "interception_rate",
          label: "护栏拦截率",
          unit: "%",
          baselineValue: 1.4,
          candidateValue: 1.9,
          higherIsBetter: false,
        },
      ],
      gates: [
        {
          id: "gate-eval",
          name: "核心回归评测集通过率",
          category: "质量基准",
          status: "passed",
          detail: "320 条工单回归样例通过率 98.4%，高于 97% 门禁线。",
          metricSummary: "98.4% >= 97%",
        },
        {
          id: "gate-guardrail",
          name: "护栏拦截率漂移校验",
          category: "安全门禁",
          status: "blocked",
          detail: "候选版本拦截率上升 0.5%，需安全值班复检或人工覆写放行。",
          metricSummary: "+0.5% > +0.3%",
        },
      ],
      promptDiff: [
        {
          id: "d-1",
          lineNumberBaseline: 12,
          lineNumberCandidate: 12,
          type: "unchanged",
          content: "优先核验订单号与实付状态后再生成售后建议。",
        },
        {
          id: "d-2",
          lineNumberBaseline: 13,
          type: "removed",
          content: "若知识库未命中，可自由概括退款时效规则。",
        },
        {
          id: "d-3",
          lineNumberCandidate: 13,
          type: "added",
          content: "若知识库未命中，必须转交人工复核并附带检索摘要。",
        },
      ],
    },
    {
      id: "rel-238",
      version: "v2.3.8",
      baselineVersion: "v2.3.5",
      summary: "上线工单状态字段结构化校验",
      author: "周明远",
      createdAt: "2026-12-18 16:40",
      status: "promoted",
      currentStageIndex: 2,
      stages: [
        { id: "st-1", label: "10% 灰度", trafficPercent: 10, state: "completed" },
        { id: "st-2", label: "50% 放量", trafficPercent: 50, state: "completed" },
        { id: "st-3", label: "100% 全量", trafficPercent: 100, state: "completed" },
      ],
      metrics: [
        {
          id: "m-s-238",
          key: "success_rate",
          label: "任务成功率",
          unit: "%",
          baselineValue: 95.1,
          candidateValue: 96.2,
          higherIsBetter: true,
        },
      ],
      gates: [
        {
          id: "gate-238",
          name: "核心回归评测集通过率",
          category: "质量基准",
          status: "passed",
          detail: "全部回归测试通过。",
        },
      ],
      promptDiff: [
        {
          id: "d-238-1",
          lineNumberCandidate: 8,
          type: "added",
          content: "严格输出 JSON 结构化字段。",
        },
      ],
    },
  ],
};

describe("AgentReleasesScreen", () => {
  it("支持门禁覆写、灰度推进、回滚以及历史版本切换与 Prompt Diff 筛选", async () => {
    const user = userEvent.setup();
    const onSelectRelease = vi.fn<(releaseId: string) => void>();
    const onPromoteRelease =
      vi.fn<(release: AgentReleaseRecord, nextStage: AgentReleaseStage) => void>();
    const onRollbackRelease = vi.fn<(release: AgentReleaseRecord) => void>();
    const onReviewGate =
      vi.fn<
        (
          release: AgentReleaseRecord,
          gate: AgentReleaseGate,
          action: AgentReleaseGateAction,
        ) => void
      >();

    render(
      <AgentReleasesScreen
        data={SAMPLE_RELEASES_DATA}
        onSelectRelease={onSelectRelease}
        onPromoteRelease={onPromoteRelease}
        onRollbackRelease={onRollbackRelease}
        onReviewGate={onReviewGate}
      />,
    );

    const promoteBtn = screen.getByRole("button", { name: /推进至 50% 放量/ });
    expect(promoteBtn.hasAttribute("disabled")).toBe(true);

    await user.click(screen.getByRole("button", { name: "人工覆写" }));
    expect(onReviewGate).toHaveBeenCalledWith(
      expect.objectContaining({ id: "rel-240" }),
      expect.objectContaining({ id: "gate-guardrail" }),
      "override",
    );

    expect(promoteBtn.hasAttribute("disabled")).toBe(false);
    await user.click(promoteBtn);
    expect(onPromoteRelease).toHaveBeenCalledWith(
      expect.objectContaining({ id: "rel-240" }),
      expect.objectContaining({ id: "st-50" }),
    );

    await user.click(screen.getByRole("button", { name: "仅看变更" }));
    expect(document.querySelectorAll('[data-slot="agent-releases-diff-row"]').length).toBe(2);

    await user.click(screen.getByRole("button", { name: "回滚至基线" }));
    expect(onRollbackRelease).toHaveBeenCalledWith(expect.objectContaining({ id: "rel-240" }));

    const prevChip = document.querySelector<HTMLButtonElement>(
      '[data-slot="agent-releases-version-chip"][data-release-id="rel-238"]',
    );
    expect(prevChip).toBeTruthy();
    if (prevChip) await user.click(prevChip);
    expect(onSelectRelease).toHaveBeenCalledWith("rel-238");
    expect(screen.getByText("严格输出 JSON 结构化字段。")).toBeTruthy();
  });

  it("支持 shell='inset' 外壳包裹与自定义数值格式化", () => {
    render(
      <AgentReleasesScreen
        data={SAMPLE_RELEASES_DATA}
        formatValue={(v) => `[${v}]`}
        shell="inset"
        shellData={{
          workspace: { name: "Nova Ops" },
          navItems: [{ id: "releases", label: "发布管理" }],
        }}
      />,
    );

    expect(document.querySelector('[data-slot="app-shell"]')?.getAttribute("data-frame")).toBe(
      "inset",
    );
    expect(screen.getByText("当前流量 [10]%")).toBeTruthy();
  });

  it("支持 adapter、数据状态切换与自定义 labels", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <AgentReleasesScreen
        data={{
          board: "风控智能体发布单",
          ver: "v1.2.0",
          prev: "v1.1.9",
        }}
        adapter={(raw: { board: string; ver: string; prev: string }): AgentReleasesData => ({
          title: raw.board,
          releases: [
            {
              id: "r-1",
              version: raw.ver,
              baselineVersion: raw.prev,
              summary: "优化风险解释模板",
              author: "系统流水线",
              createdAt: "2026-12-22",
              status: "canary",
              currentStageIndex: 0,
              stages: [{ id: "s1", label: "10% 灰度", trafficPercent: 10, state: "active" }],
              metrics: [],
              gates: [],
              promptDiff: [],
            },
          ],
        })}
        labels={{ rolloutHeading: "发布放量轨道" }}
      />,
    );

    expect(screen.getByText("风控智能体发布单")).toBeTruthy();
    expect(screen.getByText("发布放量轨道")).toBeTruthy();

    rerender(
      <AgentReleasesScreen
        data={SAMPLE_RELEASES_DATA}
        status="error"
        error="发布中心元数据拉取失败"
        onRetry={onRetry}
        labels={{ retry: "重新加载发布单" }}
      />,
    );

    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重新加载发布单" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
