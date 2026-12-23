/**
 * AgentThreadScreen 展示站示例共用数据。
 */
import type { AgentThreadData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const AGENT_THREAD_SAMPLE_DATA: AgentThreadData = {
  threadId: "thr-7824",
  title: "结算服务延迟飙升排查与灰度决策",
  subtitle: "单线程持续编排 · 支持断线续传",
  agentName: "Atlas 运维协作者",
  connectionStatus: "disconnected",
  entries: [
    {
      id: "msg-1",
      kind: "message",
      role: "user",
      author: "林澈",
      timestamp: "15:10",
      content: "华东结算服务最近 10 分钟 P99 升至 1.8s，请定位瓶颈并在需要切流前向我确认。",
    },
    {
      id: "prog-1",
      kind: "progress",
      title: "根因排查与止损编排进度",
      status: "running",
      completedSteps: 3,
      totalSteps: 5,
      eta: "后台仍在持续拉取慢查询样本，预计 35 秒内完成全量核验",
      steps: [
        { id: "ps-1", label: "拉取入口网关 P99", status: "completed" },
        { id: "ps-2", label: "检索慢日志堆栈", status: "completed" },
        { id: "ps-3", label: "核对连接池水位", status: "completed" },
        { id: "ps-4", label: "等待人工切流决策", status: "running" },
        { id: "ps-5", label: "验证恢复曲线", status: "waiting" },
      ],
    },
    {
      id: "batch-1",
      kind: "tool-batch",
      summary: "并行采集网关延迟、数据库连接池与最新变更单",
      timestamp: "15:11",
      totalDurationMs: 620,
      calls: [
        {
          id: "call-metrics",
          toolName: "metrics.query_p99",
          status: "completed",
          durationMs: 240,
          inputSummary: '{"service":"billing-api","region":"cn-east","window":"15m"}',
          outputSummary: '{"p99Ms":1840,"baselineMs":210,"delta":"+776%"}',
        },
        {
          id: "call-pool",
          toolName: "db.inspect_pool",
          status: "completed",
          durationMs: 215,
          inputSummary: '{"cluster":"billing-pg-primary"}',
          outputSummary: '{"activeConns":200,"maxConns":200,"waitingQueue":64}',
        },
        {
          id: "call-deploy",
          toolName: "deploy.recent_releases",
          status: "completed",
          durationMs: 165,
          inputSummary: '{"service":"billing-api","limit":3}',
          outputSummary: '{"latest":"v4.12.0","deployedAt":"14:58","changed":"batch_reconcile"}',
        },
      ],
    },
    {
      id: "msg-2",
      kind: "message",
      role: "agent",
      author: "Atlas 运维协作者",
      model: "atlas-reasoner",
      timestamp: "15:12",
      content:
        "已定位根因：v4.12.0 上线的批量对账任务占满了主库全部 200 个连接，导致在线支付查询排队超时。建议立即暂停对账批任务或将只读查询切至只读副本。",
    },
    {
      id: "dec-1",
      kind: "decision",
      title: "选择线上止损方案",
      description: "请选择要执行的自动化止损动作，确认后线程将继续执行并汇报恢复指标。",
      status: "pending",
      options: [
        {
          id: "opt-pause-batch",
          label: "暂停对账批任务并切流只读查询至副本",
          description: "预计 45 秒内释放主库连接池，不影响实时结算写入",
          tone: "primary",
        },
        {
          id: "opt-rollback",
          label: "整包回滚至 v4.11.9 稳定版本",
          description: "回滚耗时约 3 分钟，期间保持只读降级保护",
          tone: "neutral",
        },
        {
          id: "opt-observe",
          label: "仅限流批任务并发至 20% 并持续观测",
          description: "保留当前版本，适合低峰期进一步抓包定位",
          tone: "neutral",
        },
      ],
    },
  ],
};

export interface RawThreadTranscript {
  sessionName: string;
  assistant: string;
  offline: boolean;
  timeline: {
    key: string;
    sender: "user" | "agent";
    speaker: string;
    time: string;
    body: string;
  }[];
}

export const RAW_THREAD_TRANSCRIPT: RawThreadTranscript = {
  sessionName: "知识库向量重建对话线程",
  assistant: "Nova 编排助手",
  offline: false,
  timeline: [
    {
      key: "t1",
      sender: "user",
      speaker: "研发值班",
      time: "10:00",
      body: "请校验昨日新增的 120 篇产品手册是否已完成切片入库。",
    },
    {
      key: "t2",
      sender: "agent",
      speaker: "Nova 编排助手",
      time: "10:01",
      body: "已核验完成：118 篇已建立向量索引，2 篇超长 PDF 正在后台分片队列中处理。",
    },
  ],
};
