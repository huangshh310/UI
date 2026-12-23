/**
 * AgentHandoffsScreen 展示站示例共用数据。
 */
import type { AgentHandoffsData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const AGENT_HANDOFFS_SAMPLE_DATA: AgentHandoffsData = {
  title: "单次运行泳道交接视图",
  subtitle: "按人工成员、智能体与外部工具追踪控制权交接、上下文载荷与人工审批拍板",
  runId: "RUN-20261222-841",
  runStatus: "awaiting_approval",
  totalDurationMs: 6840,
  participants: [
    { id: "part-human", name: "值班架构师 · 陈致远", role: "human", subtitle: "人工拍板人" },
    { id: "part-triage", name: "告警分诊智能体", role: "agent", subtitle: "根因定位编排" },
    { id: "part-remediate", name: "变更预案智能体", role: "agent", subtitle: "回滚方案生成" },
    { id: "part-gateway", name: "配置中心 API", role: "tool", subtitle: "外部只读/变更工具" },
  ],
  handoffs: [
    {
      id: "ho-01",
      sequence: 1,
      fromId: "part-human",
      toId: "part-triage",
      title: "触发核心接口延迟异常排查",
      payloadSummary: "支付回调 P95 延迟突升至 2.8s，授权只读检索近 2 小时发布记录",
      contextPayload:
        '{\n  "incidentId": "INC-4920",\n  "service": "payment-callback",\n  "p95Ms": 2810,\n  "permission": "readonly"\n}',
      durationMs: 380,
      timestamp: "15:14:02",
      status: "completed",
    },
    {
      id: "ho-02",
      sequence: 2,
      fromId: "part-triage",
      toId: "part-gateway",
      title: "拉取最近一次灰度配置差异",
      payloadSummary: "查询 payment-callback 命名空间最近 3 次配置提交快照",
      contextPayload:
        '{\n  "tool": "config.diff_recent",\n  "namespace": "payment-callback",\n  "limit": 3\n}',
      durationMs: 1420,
      timestamp: "15:14:04",
      status: "completed",
    },
    {
      id: "ho-03",
      sequence: 3,
      fromId: "part-triage",
      toId: "part-remediate",
      title: "移交根因证据生成回滚预案",
      payloadSummary: "定位连接池上限由 64 下调至 16 导致排队，请求生成安全回退参数",
      contextPayload:
        '{\n  "rootCause": "pool_max_connections_reduced",\n  "baseline": 64,\n  "current": 16,\n  "confidence": 0.94\n}',
      durationMs: 2150,
      timestamp: "15:14:06",
      status: "completed",
    },
    {
      id: "ho-04",
      sequence: 4,
      fromId: "part-remediate",
      toId: "part-human",
      title: "提交生产连接池参数回退审批",
      payloadSummary: "申请将 payment-callback 连接池恢复至 64 并开启 5 分钟指标观察",
      contextPayload:
        '{\n  "target": "config.apply_rollback",\n  "namespace": "payment-callback",\n  "patch": { "poolMaxConnections": 64 },\n  "dryRunPassed": true\n}',
      durationMs: 890,
      timestamp: "15:14:09",
      status: "pending_approval",
      approvalReason: "涉及生产配置写入接口，按变更护栏策略须由值班架构师当场拍板放行。",
    },
  ],
};

export interface RawRunHandoffTrace {
  viewTitle: string;
  execId: string;
  lanes: { code: string; title: string; category: "human" | "agent" | "tool" }[];
  transfers: {
    id: string;
    step: number;
    sender: string;
    receiver: string;
    label: string;
    digest: string;
    rawJson: string;
    elapsedMs: number;
    time: string;
    needsApproval: boolean;
  }[];
}

export const RAW_RUN_HANDOFF_TRACE: RawRunHandoffTrace = {
  viewTitle: "合规文档核验交接轨迹",
  execId: "EXEC-7704",
  lanes: [
    { code: "l-ops", title: "合规复核专员", category: "human" },
    { code: "l-bot", title: "条款比对智能体", category: "agent" },
    { code: "l-ocr", title: "文档解析工具", category: "tool" },
  ],
  transfers: [
    {
      id: "t-1",
      step: 1,
      sender: "l-ops",
      receiver: "l-bot",
      label: "提交供应商补充协议比对",
      digest: "比对违约条款与保密期限变更",
      rawJson: '{"docId":"SUP-2026-88","checks":["penalty","nda"]}',
      elapsedMs: 290,
      time: "10:40:12",
      needsApproval: false,
    },
    {
      id: "t-2",
      step: 2,
      sender: "l-bot",
      receiver: "l-ocr",
      label: "抽取签章页与修订批注",
      digest: "解析 12 页扫描件关键段落坐标",
      rawJson: '{"tool":"doc.extract_sections","pages":12}',
      elapsedMs: 1640,
      time: "10:40:14",
      needsApproval: false,
    },
    {
      id: "t-3",
      step: 3,
      sender: "l-bot",
      receiver: "l-ops",
      label: "请求确认高风险违约上限改动",
      digest: "发现违约金上限由 20% 调整为 35%，待人工拍板",
      rawJson: '{"clause":"8.3","before":"20%","after":"35%","risk":"high"}',
      elapsedMs: 520,
      time: "10:40:16",
      needsApproval: true,
    },
  ],
};
