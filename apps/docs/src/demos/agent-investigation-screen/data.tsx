import type { AgentInvestigationScreenData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const AGENT_INVESTIGATION_SAMPLE_DATA: AgentInvestigationScreenData = {
  incident: {
    id: "INC-2048",
    title: "华东结算网关 P99 延迟突增与数据库连接池饱和",
    severity: "p1",
    impactScope: "华东结算网关与商户对账回调（受影响请求占比 18.4%）",
    status: "awaiting-approval",
    startedAt: "2026-04-12 16:08",
    durationLabel: "已持续 14m 20s",
  },
  steps: [
    {
      id: "step-fork",
      phase: "fork",
      title: "告警聚类与三路假设分叉",
      agentName: "Vega 协调体",
      model: "Nova-4",
      status: "confirmed",
      summary: "将突发高延迟拆解为数据库慢查询、上游鉴权网关限流、缓存穿透 3 条并行排查分支。",
      durationMs: 380,
      confidencePercent: 98,
      evidence: [
        "16:08:12 起华东集群 P99 耗时由 145ms 跃升至 1,840ms",
        "异常错误指纹集中在 ConnectionPoolExhausted（占比 89%）",
      ],
    },
    {
      id: "step-branch-db-1",
      phase: "branch",
      branchId: "br-db",
      branchLabel: "分支 A · 数据库链路",
      title: "活跃连接与锁等待采样",
      agentName: "Atlas 数据库体",
      model: "Atlas-Reason",
      status: "confirmed",
      summary: "发现 47 条活跃慢查询持续持有只读池连接，平均执行时间 12.4 秒。",
      durationMs: 1120,
      confidencePercent: 94,
      evidence: [
        "活跃等待连接峰值达到 47 / 48 上限",
        "Top 1 慢 SQL 指向 settlement_ledger 表的商户流水对账查询",
      ],
      queryPreview:
        "SELECT state, wait_event, count(*) FROM pg_stat_activity WHERE datname = 'settlement' GROUP BY 1, 2;",
    },
    {
      id: "step-branch-db-2",
      phase: "branch",
      branchId: "br-db",
      branchLabel: "分支 A · 数据库链路",
      title: "执行计划与变更比对",
      agentName: "Atlas 数据库体",
      model: "Atlas-Reason",
      status: "confirmed",
      summary: "16:05 发布的对账脚本新增过滤条件未命中现有索引，触发千万行全表顺序扫描。",
      durationMs: 890,
      confidencePercent: 97,
      evidence: [
        "EXPLAIN ANALYZE 显示 Seq Scan 扫描 1,420 万行记录",
        "缺失 (merchant_id, created_at) 联合索引",
      ],
      queryPreview:
        "EXPLAIN (ANALYZE, BUFFERS) SELECT id, amount FROM settlement_ledger WHERE merchant_id = $1 AND created_at >= $2;",
    },
    {
      id: "step-branch-cache",
      phase: "branch",
      branchId: "br-cache",
      branchLabel: "分支 B · 缓存层",
      title: "热点 Key 命中率与驱逐核验",
      agentName: "Orbit 缓存体",
      model: "Nova-Mini",
      status: "ruled-out",
      summary: "内存缓存分片命中率保持 99.3%，内存水位 54%，未见穿透或驱逐飙升。",
      durationMs: 520,
      confidencePercent: 93,
      evidence: ["全部分片命中率 >= 99.1%", "慢日志队列无超 10ms 命令"],
    },
    {
      id: "step-branch-edge",
      phase: "branch",
      branchId: "br-edge",
      branchLabel: "分支 C · 上游网关",
      title: "入口限流与证书握手检查",
      agentName: "Pulse 网络体",
      model: "Nova-Mini",
      status: "ruled-out",
      summary: "边界网关 429 比例低于 0.02%，TLS 握手耗时无异常，排除入口限流。",
      durationMs: 470,
      confidencePercent: 91,
      evidence: ["边界节点 CPU 与网卡吞吐均在基线内", "跨可用区 RTT 保持 1.8ms"],
    },
    {
      id: "step-join",
      phase: "join",
      title: "多路证据汇合与根因收敛",
      agentName: "Atlas 研判体",
      model: "Atlas-Reason",
      status: "confirmed",
      summary: "综合 3 条分支结论，确认根因为新上线对账查询缺失复合索引导致连接池耗尽。",
      durationMs: 610,
      confidencePercent: 96,
      evidence: [
        "分支 A 证实慢查询全表扫描占满连接池",
        "分支 B 与分支 C 已排除缓存及边界网关异常",
        "时间线与 16:05 对账任务发布完全吻合",
      ],
    },
  ],
  findings: [
    {
      id: "finding-root",
      title: "账务流水表缺失联合索引引发连接池耗尽",
      detail:
        "16:05 发布的对账查询按 merchant_id 与 created_at 过滤，触发顺序扫描，单次占用连接 12s 以上并耗尽连接池。",
      isRootCause: true,
      confidencePercent: 96,
      relatedStepId: "step-branch-db-2",
    },
    {
      id: "finding-timeout",
      title: "连接池慢查询熔断阈值偏高",
      detail: "当前 statement_timeout 为 15000ms，未能及时中断失控查询，放大了上游请求排队。",
      confidencePercent: 89,
      relatedStepId: "step-branch-db-1",
    },
  ],
  fixProposal: {
    id: "fix-settlement-index",
    title: "并发补齐联合索引并收紧连接池超时阈值",
    summary: "采用无锁并发方式创建复合索引，并将只读池查询超时由 15000ms 下调至 3000ms 以防雪崩。",
    risk: "low",
    status: "pending",
    targetScope: "settlement-db-ro / gateway-pool-east",
    changes: [
      "在只读副本执行 CREATE INDEX CONCURRENTLY idx_ledger_merchant_created ON settlement_ledger (merchant_id, created_at DESC)",
      "将 gateway-pool-east 的 statement_timeout 调整为 3000ms 并开启慢查询快速失败",
      "变更完成后自动触发 3 分钟 P99 延迟回归观测",
    ],
    rollbackPlan: "若索引构建期间写入延迟升高超过 15ms，立即中止建索引并恢复原超时参数。",
  },
};

export interface RawIncidentReportPayload {
  caseNo: string;
  headline: string;
  level: "p0" | "p1" | "p2" | "p3";
  affected: string;
  nodes: {
    id: string;
    stage: "fork" | "branch" | "join";
    lane?: string;
    laneName?: string;
    label: string;
    owner: string;
    verdict: "confirmed" | "ruled-out" | "running" | "pending";
    note: string;
  }[];
  conclusions: { id: string; heading: string; text: string; root?: boolean }[];
  actionPlan: { id: string; label: string; detail: string; steps: string[] };
}

export const RAW_INCIDENT_REPORT_PAYLOAD: RawIncidentReportPayload = {
  caseNo: "INC-3092",
  headline: "订单异步回调队列积压诊断",
  level: "p2",
  affected: "华北订单通知服务",
  nodes: [
    {
      id: "n-fork",
      stage: "fork",
      label: "异常分叉派发",
      owner: "Vega 协调体",
      verdict: "confirmed",
      note: "同时核验消费者线程阻塞与下游回调超时。",
    },
    {
      id: "n-b1",
      stage: "branch",
      lane: "l1",
      laneName: "消费者吞吐",
      label: "线程池堆栈采样",
      owner: "Atlas 诊断体",
      verdict: "confirmed",
      note: "单实例反序列化线程池打满，队列深度突破 8,000。",
    },
    {
      id: "n-b2",
      stage: "branch",
      lane: "l2",
      laneName: "网络连通性",
      label: "下游回调探活",
      owner: "Pulse 网络体",
      verdict: "ruled-out",
      note: "下游回调接口平均响应 48ms，状态正常。",
    },
    {
      id: "n-join",
      stage: "join",
      label: "汇合根因结论",
      owner: "Atlas 研判体",
      verdict: "confirmed",
      note: "确认为消费者并发配额不足引起消息积压。",
    },
  ],
  conclusions: [
    {
      id: "c1",
      heading: "消费并发度不足",
      text: "午间促销流量翻倍后，当前 4 线程消费者无法消化突发消息。",
      root: true,
    },
  ],
  actionPlan: {
    id: "fix-worker-scale",
    label: "扩容消费工作线程至 12 路",
    detail: "动态调高订单回调消费组并发参数，快速清空积压队列。",
    steps: ["更新 worker_concurrency 从 4 至 12", "观察 5 分钟消费滞后量归零"],
  },
};
