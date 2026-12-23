/**
 * AgentInboxBoardScreen 展示站示例共用数据。
 */
import type { AgentInboxBoardData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const AGENT_INBOX_BOARD_SAMPLE_DATA: AgentInboxBoardData = {
  title: "后台智能体任务收件箱",
  subtitle: "固定三列追踪异步执行进度，点击任意任务卡片展开右侧审阅面板",
  agents: [
    { id: "ag-release", name: "发布巡检智能体", role: "发布门禁" },
    { id: "ag-security", name: "安全审计智能体", role: "策略核查" },
    { id: "ag-perf", name: "性能诊断智能体", role: "压测分析" },
    { id: "ag-docs", name: "文档编撰智能体", role: "变更总结" },
  ],
  tasks: [
    {
      id: "task-auth-upgrade",
      code: "AGT-408",
      title: "合并鉴权网关令牌轮换补丁",
      column: "needs_you",
      agentId: "ag-release",
      agentName: "发布巡检智能体",
      model: "nova-planner-2",
      riskLevel: "high",
      updatedAt: "3 分钟前",
      durationMs: 4620,
      summary: "已完成签名密钥双轨过渡补丁与 22 项集成回归测试，等待人工复核后合入发布分支。",
      risks: [
        "影响网关短期访问令牌签发逻辑，需核对灰度比例不超过 10%",
        "旧版本客户端需保持 24 小时公钥兼容窗口",
      ],
      logs: [
        {
          id: "lg-1",
          timestamp: "14:12:04",
          level: "info",
          message: "拉取 release/2.19 分支差异补丁",
        },
        {
          id: "lg-2",
          timestamp: "14:12:18",
          level: "info",
          message: "执行 22 项鉴权集成用例，全部通过",
        },
        {
          id: "lg-3",
          timestamp: "14:12:25",
          level: "warn",
          message: "触发高风险认证改动拦截策略，已移入待人工处理列",
        },
      ],
      artifact: {
        name: "patch-token-rotation-408.diff",
        kind: "代码补丁",
        sizeLabel: "31.4 KB",
        href: "https://example.invalid/artifacts/patch-token-rotation-408",
      },
      tags: ["鉴权", "灰度发布"],
    },
    {
      id: "task-policy-audit",
      code: "AGT-411",
      title: "确认生产出口白名单新增域名",
      column: "needs_you",
      agentId: "ag-security",
      agentName: "安全审计智能体",
      model: "atlas-reasoner",
      riskLevel: "medium",
      updatedAt: "9 分钟前",
      durationMs: 2890,
      summary: "检测到定时同步任务新增外部账单回调域名，已完成 TLS 证书与协议白名单校验。",
      risks: ["需确认该外部域名属于已签约结算服务商"],
      logs: [
        {
          id: "lg-4",
          timestamp: "14:06:11",
          level: "info",
          message: "校验目标域名 HTTPS 证书链通过",
        },
        {
          id: "lg-5",
          timestamp: "14:06:15",
          level: "warn",
          message: "白名单首次出现该主机名，等待审批",
        },
      ],
      artifact: {
        name: "egress-allowlist-411.json",
        kind: "策略配置",
        sizeLabel: "4.6 KB",
      },
      tags: ["安全策略", "外链"],
    },
    {
      id: "task-p99-replay",
      code: "AGT-415",
      title: "回放华东集群高峰期 P99 延迟轨迹",
      column: "running",
      agentId: "ag-perf",
      agentName: "性能诊断智能体",
      model: "atlas-reasoner",
      riskLevel: "medium",
      updatedAt: "执行中",
      durationMs: 3140,
      progressPercent: 72,
      summary: "正在对照近 7 天查询计划与连接池等待队列，定位订单详情接口尾延迟抖动原因。",
      risks: ["采样窗口覆盖高峰流量，聚合过程可能额外消耗只读副本 IO"],
      logs: [
        { id: "lg-6", timestamp: "14:14:01", level: "info", message: "加载 16 个分片慢查询快照" },
        {
          id: "lg-7",
          timestamp: "14:14:22",
          level: "info",
          message: "已完成 72% 索引命中率关联分析",
        },
      ],
      tags: ["性能诊断", "时序"],
    },
    {
      id: "task-dep-scan",
      code: "AGT-418",
      title: "巡检多包工作区依赖许可证合规性",
      column: "running",
      agentId: "ag-security",
      agentName: "安全审计智能体",
      model: "pulse-fast",
      riskLevel: "low",
      updatedAt: "执行中",
      durationMs: 1280,
      progressPercent: 45,
      summary: "正在扫描 workspace catalog 内全部 68 个直接依赖的许可证声明与发布年龄。",
      risks: [],
      logs: [
        {
          id: "lg-8",
          timestamp: "14:14:40",
          level: "info",
          message: "已完成 31/68 个包元数据校验",
        },
      ],
      tags: ["供应链"],
    },
    {
      id: "task-weekly-notes",
      code: "AGT-402",
      title: "生成 v2.19 发布变更纪要与升级指引",
      column: "done",
      agentId: "ag-docs",
      agentName: "文档编撰智能体",
      model: "pulse-fast",
      riskLevel: "low",
      updatedAt: "26 分钟前",
      durationMs: 1120,
      summary: "已整合本周 14 项变更记录并输出面向消费方的升级检查清单，无破坏性 API 改动。",
      risks: [],
      logs: [
        {
          id: "lg-9",
          timestamp: "13:49:10",
          level: "info",
          message: "读取 14 份变更说明并去重归类",
        },
        {
          id: "lg-10",
          timestamp: "13:49:12",
          level: "info",
          message: "输出 release-v2.19.md 产物",
        },
      ],
      artifact: {
        name: "release-v2.19.md",
        kind: "发布文档",
        sizeLabel: "11.8 KB",
        href: "https://example.invalid/artifacts/release-v2.19",
      },
      tags: ["发布说明"],
    },
  ],
};

export interface RawAgentQueueSnapshot {
  workspaceBoard: string;
  items: {
    ticket: string;
    name: string;
    lane: "needs_you" | "running" | "done";
    botKey: string;
    botLabel: string;
    severity: "low" | "medium" | "high";
    elapsed: number;
    brief: string;
  }[];
}

export const RAW_AGENT_QUEUE_SNAPSHOT: RawAgentQueueSnapshot = {
  workspaceBoard: "夜间批量巡检智能体任务板",
  items: [
    {
      ticket: "OPS-81",
      name: "审批冷数据归档清理方案",
      lane: "needs_you",
      botKey: "bot-storage",
      botLabel: "存储治理智能体",
      severity: "high",
      elapsed: 2450,
      brief: "计划归档 180 天前审计明细表，预计释放 1.4 TB 磁盘空间，等待人工签批。",
    },
    {
      ticket: "OPS-82",
      name: "重算核心看板缓存预热任务",
      lane: "running",
      botKey: "bot-cache",
      botLabel: "缓存预热智能体",
      severity: "low",
      elapsed: 980,
      brief: "正在分批刷新 24 个高频查询窗口的边缘缓存。",
    },
    {
      ticket: "OPS-83",
      name: "导出昨日异常告警周报",
      lane: "done",
      botKey: "bot-report",
      botLabel: "值班播报智能体",
      severity: "low",
      elapsed: 640,
      brief: "已归档 9 条告警处置耗时与值班响应指标。",
    },
  ],
};
