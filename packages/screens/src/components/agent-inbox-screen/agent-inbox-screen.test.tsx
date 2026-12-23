import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AgentInboxScreen,
  type AgentInboxDecisionItem,
  type AgentInboxDecisionSubmission,
  type AgentInboxScreenData,
  type AppShellData,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_INBOX_DATA: AgentInboxScreenData = {
  title: "编排器决策收件箱",
  subtitle: "逐题确认关键分支与高风险动作",
  orchestratorName: "Orch-Core",
  items: [
    {
      id: "dec-1",
      kind: "choice",
      title: "选择检索降级兜底策略",
      prompt: "向量索引副本延迟升高，请选择当前编排轮次的查询降级策略。",
      agentName: "检索协调智能体",
      agentRole: "检索编排",
      workflowTitle: "问答路由优化",
      urgency: "high",
      contextChips: ["P99 380ms", "副本延迟 +140ms"],
      options: [
        {
          id: "opt-hybrid",
          label: "保留混合召回并收紧超时",
          description: "超出 200ms 自动回退关键词索引。",
          recommended: true,
          impactHint: "召回率 -1.2%，延迟 -45%",
        },
        {
          id: "opt-bm25",
          label: "全量切换关键词索引",
          description: "立即绕过向量集群以保障响应稳定性。",
          impactHint: "延迟最低，语义覆盖下降",
        },
      ],
    },
    {
      id: "dec-2",
      kind: "variants",
      title: "对比两个发布说明重写方案",
      prompt: "文档智能体生成了两版发布说明变体，请选择面向客户门户发布的版本。",
      agentName: "发版文档智能体",
      agentRole: "内容起草",
      urgency: "normal",
      variants: [
        {
          id: "var-concise",
          title: "精简变更摘要版",
          summary: "按模块浓缩为 3 条核心影响，便于值班快速扫读。",
          badge: "推荐",
          recommended: true,
          metrics: [
            { label: "预计阅读", value: "45 秒" },
            { label: "条目数", value: "3 条" },
          ],
          preview: "v2.18 优化检索缓存与限流阈值，无破坏性接口变更。",
        },
        {
          id: "var-detailed",
          title: "全量技术明细版",
          summary: "逐项列出指标前后对比、配置键变更与回滚命令。",
          metrics: [
            { label: "预计阅读", value: "3 分钟" },
            { label: "条目数", value: "11 条" },
          ],
          preview: "新增 rate_limit.burst_window 配置项，默认值 60s。",
        },
      ],
    },
    {
      id: "dec-3",
      kind: "approval",
      title: "批准调整生产网关灰度比例",
      prompt: "发布智能体已完成 5% 灰度健康检查，申请放量至 25%。",
      agentName: "发布护航智能体",
      agentRole: "变更执行",
      urgency: "critical",
      action: {
        actionName: "gateway.routing.setWeight",
        target: "prod-cn-east / order-gateway",
        riskLevel: "high",
        payloadPreview: '{ "stable": 75, "canary": 25 }',
        rollbackNote: "若 5xx 错误率连续 2 分钟超过 0.5%，自动回切至 stable=100%。",
      },
    },
  ],
};

const SHELL_DATA: AppShellData = {
  workspace: { name: "Nova Studio", monogram: "N" },
  navItems: [{ id: "inbox", label: "决策收件箱" }],
};

describe("AgentInboxScreen", () => {
  it("支持队列进度切换、三种题型渲染、数字键 1-4 与 Enter 提交、跳过回调及清零完成态", async () => {
    const user = userEvent.setup();
    const onSubmitDecision = vi.fn<(submission: AgentInboxDecisionSubmission) => void>();
    const onSkipItem = vi.fn<(item: AgentInboxDecisionItem) => void>();

    render(
      <AgentInboxScreen
        data={SAMPLE_INBOX_DATA}
        onSubmitDecision={onSubmitDecision}
        onSkipItem={onSkipItem}
      />,
    );

    expect(screen.getByText("1 / 3")).toBeTruthy();
    expect(screen.getByText("选择检索降级兜底策略")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "跳过此题" }));
    expect(onSkipItem).toHaveBeenCalledWith(expect.objectContaining({ id: "dec-1" }));
    expect(screen.getByText("2 / 3")).toBeTruthy();
    expect(screen.getByText("对比两个发布说明重写方案")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "上一题" }));
    expect(screen.getByText("1 / 3")).toBeTruthy();

    await user.type(screen.getByLabelText("决策备注"), "优先保障核心链路稳定");
    const firstOption = screen.getByRole("button", { name: /保留混合召回/ });
    firstOption.focus();
    await user.keyboard("2{Enter}");

    expect(onSubmitDecision).toHaveBeenCalledWith({
      itemId: "dec-1",
      kind: "choice",
      selectionId: "opt-bm25",
      selectionLabel: "全量切换关键词索引",
      approved: undefined,
      note: "优先保障核心链路稳定",
    });

    expect(screen.getByText("2 / 3")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: /全量技术明细版/ }));
    await user.click(screen.getByRole("button", { name: "提交并进入下一题" }));
    expect(onSubmitDecision).toHaveBeenLastCalledWith(
      expect.objectContaining({
        itemId: "dec-2",
        kind: "variants",
        selectionId: "var-detailed",
      }),
    );

    expect(screen.getByText("3 / 3")).toBeTruthy();
    expect(screen.getByText("gateway.routing.setWeight")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: /批准执行/ }));
    await user.click(screen.getByRole("button", { name: "提交并进入下一题" }));

    expect(onSubmitDecision).toHaveBeenLastCalledWith(
      expect.objectContaining({
        itemId: "dec-3",
        kind: "approval",
        selectionId: "approve",
        approved: true,
      }),
    );
    expect(screen.getByText("待拍板队列已全部清零")).toBeTruthy();
  });

  it("支持 adapter、数据状态切换、自定义 labels 与 shell='inset'", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <AgentInboxScreen
        shell="inset"
        shellData={SHELL_DATA}
        data={{
          heading: "值班审批收件箱",
          queue: [
            {
              key: "q-1",
              subject: "放行数据回填脚本",
              body: "请确认是否在低峰期执行订单表回填。",
              owner: "数据运维智能体",
              target: "orders_archive",
            },
          ],
        }}
        adapter={(raw: {
          heading: string;
          queue: { key: string; subject: string; body: string; owner: string; target: string }[];
        }) => ({
          title: raw.heading,
          items: raw.queue.map((entry) => ({
            id: entry.key,
            kind: "approval" as const,
            title: entry.subject,
            prompt: entry.body,
            agentName: entry.owner,
            action: {
              actionName: "db.backfill.run",
              target: entry.target,
              riskLevel: "high" as const,
            },
          })),
        })}
        labels={{ submitDecision: "确认拍板" }}
      />,
    );

    expect(screen.getByText("Nova Studio")).toBeTruthy();
    expect(screen.getByText("值班审批收件箱")).toBeTruthy();
    expect(screen.getByRole("button", { name: "确认拍板" })).toBeTruthy();

    rerender(<AgentInboxScreen status="loading" labels={{ loading: "正在同步编排器队列" }} />);
    expect(screen.getByText("正在同步编排器队列")).toBeTruthy();

    rerender(<AgentInboxScreen status="empty" labels={{ empty: "当前无待拍板事项" }} />);
    expect(screen.getByText("当前无待拍板事项")).toBeTruthy();

    rerender(
      <AgentInboxScreen
        status="error"
        error="决策队列连接超时"
        onRetry={onRetry}
        labels={{ retry: "重新拉取队列" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重新拉取队列" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
