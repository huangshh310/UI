import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AgentInvestigationScreen,
  type AgentInvestigationFixDecision,
  type AgentInvestigationScreenData,
  type AgentInvestigationStep,
  type AppShellData,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_INVESTIGATION_DATA: AgentInvestigationScreenData = {
  incident: {
    id: "INC-2048",
    title: "华东结算网关 P99 延迟突增与连接池耗尽",
    severity: "p1",
    impactScope: "华东支付结算链路（约 18% 商户回调延迟）",
    status: "awaiting-approval",
    startedAt: "2026-04-12 16:08",
    durationLabel: "已持续 14m",
  },
  steps: [
    {
      id: "step-fork",
      phase: "fork",
      title: "告警聚类与假设分叉",
      agentName: "Vega 协调体",
      model: "Nova-4",
      status: "confirmed",
      summary: "拆分数据库锁等待、上游网关限流与缓存穿透 3 条并行排查分支。",
      durationMs: 420,
    },
    {
      id: "step-db",
      phase: "branch",
      branchId: "br-db",
      branchLabel: "假设 A · 数据库连接池",
      title: "连接池等待队列采样",
      agentName: "Atlas 数据库体",
      model: "Atlas-Reason",
      status: "confirmed",
      summary: "慢查询缺少复合索引导致连接归还耗时超过 12s，连接池占用率达 99%。",
      durationMs: 1180,
      confidencePercent: 96,
      evidence: [
        "pg_stat_activity 捕获 43 条活跃等待连接",
        "settlement_ledger 表缺少 (merchant_id, created_at) 联合索引",
      ],
      queryPreview: "SELECT state, count(*) FROM pg_stat_activity GROUP BY state;",
    },
    {
      id: "step-cache",
      phase: "branch",
      branchId: "br-cache",
      branchLabel: "假设 B · 缓存集群",
      title: "热点 Key 命中率校验",
      agentName: "Orbit 缓存体",
      model: "Nova-Mini",
      status: "ruled-out",
      summary: "内存缓存集群命中率稳定在 99.2%，排除缓存穿透或雪崩。",
      durationMs: 610,
      confidencePercent: 92,
    },
    {
      id: "step-join",
      phase: "join",
      title: "多路证据汇合定因",
      agentName: "Atlas 研判体",
      model: "Atlas-Reason",
      status: "confirmed",
      summary: "确认根因为账务流水表缺失联合索引叠加连接池超时配置过长。",
      durationMs: 540,
      confidencePercent: 95,
    },
  ],
  findings: [
    {
      id: "find-root",
      title: "缺失联合索引触发连接池雪崩",
      detail: "16:05 发布的对账批处理触发全表扫描，持续占满结算主库只读连接池。",
      isRootCause: true,
      confidencePercent: 95,
      relatedStepId: "step-db",
    },
  ],
  fixProposal: {
    id: "fix-index-01",
    title: "在线创建联合索引并收缩慢查询超时阈值",
    summary: "以并发无锁方式补齐账务表复合索引，同时将连接池查询超时下调至 3000ms。",
    risk: "low",
    status: "pending",
    targetScope: "settlement-pg-primary / gateway-pool",
    changes: [
      "执行 CREATE INDEX CONCURRENTLY idx_ledger_merchant_created",
      "调整 statement_timeout 从 15000ms 至 3000ms",
    ],
    rollbackPlan: "若写入延迟超过 15ms，自动取消索引构建并恢复超时参数。",
  },
};

const SHELL_DATA: AppShellData = {
  workspace: { name: "Kestrel SRE", monogram: "K" },
  navItems: [{ id: "investigation", label: "根因排查" }],
};

describe("AgentInvestigationScreen", () => {
  it("支持点击拓扑节点展开详情与批准修复方案", async () => {
    const user = userEvent.setup();
    const onSelectStep = vi.fn<(step: AgentInvestigationStep) => void>();
    const onApproveFix = vi.fn<(decision: AgentInvestigationFixDecision) => void>();

    render(
      <AgentInvestigationScreen
        data={SAMPLE_INVESTIGATION_DATA}
        onSelectStep={onSelectStep}
        onApproveFix={onApproveFix}
      />,
    );

    await user.click(screen.getByRole("button", { name: /连接池等待队列采样/ }));
    expect(onSelectStep).toHaveBeenCalledWith(
      expect.objectContaining({ id: "step-db", title: "连接池等待队列采样" }),
    );
    expect(screen.getByText("pg_stat_activity 捕获 43 条活跃等待连接")).toBeTruthy();

    await user.type(screen.getByLabelText("审批备注"), "已核对索引字段，允许并发执行");
    await user.click(screen.getByRole("button", { name: "批准并执行修复" }));

    expect(onApproveFix).toHaveBeenCalledWith({
      fixId: "fix-index-01",
      title: "在线创建联合索引并收缩慢查询超时阈值",
      note: "已核对索引字段，允许并发执行",
    });
    expect(screen.getByText("已批准执行")).toBeTruthy();
  });

  it("支持拒绝修复并补充排查、adapter、数据状态切换、labels 覆盖与 shell='inset'", async () => {
    const user = userEvent.setup();
    const onRejectFix = vi.fn<(decision: AgentInvestigationFixDecision) => void>();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <AgentInvestigationScreen
        shell="inset"
        shellData={SHELL_DATA}
        data={{
          ticket: "INC-9901",
          headline: "消息消费积压排查",
          level: "p2" as const,
          scope: "华北订单消费组",
          proposalId: "fix-9",
          proposalTitle: "扩容消费分区并发度",
        }}
        adapter={(raw: {
          ticket: string;
          headline: string;
          level: "p2";
          scope: string;
          proposalId: string;
          proposalTitle: string;
        }) => ({
          incident: {
            id: raw.ticket,
            title: raw.headline,
            severity: raw.level,
            impactScope: raw.scope,
            status: "awaiting-approval",
          },
          steps: [
            {
              id: "s1",
              phase: "fork",
              title: "拉取消费组位点",
              agentName: "Vega 协调体",
              status: "confirmed",
              summary: "检测到分区 3 消费滞后。",
            },
          ],
          findings: [
            {
              id: "f1",
              title: "消费线程阻塞",
              detail: "单分区批量反序列化耗时升高",
              isRootCause: true,
            },
          ],
          fixProposal: {
            id: raw.proposalId,
            title: raw.proposalTitle,
            summary: "将消费并发数从 4 提升至 8。",
            risk: "medium",
            status: "pending",
            changes: ["调整 worker_threads 为 8"],
          },
        })}
        onRejectFix={onRejectFix}
        labels={{ findingsHeading: "诊断结论摘要" }}
      />,
    );

    expect(screen.getByText("Kestrel SRE")).toBeTruthy();
    expect(screen.getByText("消息消费积压排查")).toBeTruthy();
    expect(screen.getByText("诊断结论摘要")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "拒绝并补充排查" }));
    expect(onRejectFix).toHaveBeenCalledWith({
      fixId: "fix-9",
      title: "扩容消费分区并发度",
      note: "",
    });
    expect(screen.getByText("已退回排查")).toBeTruthy();

    rerender(<AgentInvestigationScreen status="loading" labels={{ loading: "正在重建排障图" }} />);
    expect(screen.getByText("正在重建排障图")).toBeTruthy();

    rerender(<AgentInvestigationScreen status="empty" labels={{ empty: "当前无进行中排查" }} />);
    expect(screen.getByText("当前无进行中排查")).toBeTruthy();

    rerender(
      <AgentInvestigationScreen
        status="error"
        error="故障知识库连接超时"
        onRetry={onRetry}
        labels={{ retry: "重试加载排查" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重试加载排查" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
