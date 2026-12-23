import type { AgentChatScreenData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export const AGENT_CHAT_SHELL_DATA = {
  ...APP_SHELL_SAMPLE_DATA,
  workspaceTabs: [{ id: "tab-brief", title: "2.8 灰度简报" }],
};

export const AGENT_CHAT_SAMPLE_DATA: AgentChatScreenData = {
  sessionTitle: "账单系统 2.8 灰度发布协同",
  orchestratorName: "Nova 编排主管",
  orchestratorStatus: "running",
  messages: [
    {
      id: "msg-1",
      role: "user",
      sender: "林澈",
      content: "评估今晚 22:00 账单 2.8 进行 15% 灰度放量的就绪度。",
      timestamp: "14:02",
    },
    {
      id: "msg-2",
      role: "orchestrator",
      sender: "Nova 编排主管",
      stepTag: "耗时 3 分 18 秒",
      content:
        "已拆分为 3 条并行工作流：架构调研员确认唯一索引为在线并发建表（0ms 锁表），建议将死信阈值由 5 次下调至 3 次；回归校验员已完成 42/48 项核心链路压测，当前错误率 0.00%。\n\n确认右侧简报中的灰度窗口与熔断约束后，我将立即通知文档起草员生成发布与回滚清单。",
      timestamp: "14:05",
      artifacts: ["rollout-plan-v2.8.md", "0042_billing_idempotency.sql"],
    },
  ],
  quickReplies: [
    "采纳死信阈值调整为 3 次并同步方案",
    "优先汇总高并发压测结果",
    "生成回滚演练检查清单",
  ],
  subagents: [
    {
      id: "sub-arch",
      name: "架构调研员",
      role: "依赖与变更分析",
      status: "done",
      currentStep: "完成索引迁移脚本审查并提交风险报告",
      progress: 100,
      summary: "发现 1 项配置优化建议",
      updatedAt: "2 分钟前",
    },
    {
      id: "sub-qa",
      name: "回归校验员",
      role: "端到端质量验证",
      status: "running",
      currentStep: "执行回调峰值 3,000 QPS 幂等压测（42/48）",
      progress: 86,
      summary: "当前错误率 0.00%，P99 142ms",
      updatedAt: "刚刚",
    },
    {
      id: "sub-docs",
      name: "文档起草员",
      role: "发布说明与运维手册",
      status: "waiting",
      currentStep: "等待右侧任务简报确认灰度窗口与值班联系人",
      progress: 60,
      summary: "初稿已生成，待补全回滚指令",
      updatedAt: "1 分钟前",
    },
  ],
  brief: {
    title: "结构化任务简报",
    subtitle: "修改字段并同步后，所有运行中的子智能体将按最新约束重算执行计划。",
    fields: [
      {
        id: "objective",
        label: "发布目标",
        type: "text",
        value: "账单服务 2.8 完成 15% 灰度流量验证并平稳过渡",
        required: true,
        placeholder: "输入本次多智能体协作的核心目标",
      },
      {
        id: "window",
        label: "发布窗口",
        type: "select",
        value: "tonight-22",
        options: [
          { value: "tonight-22", label: "今晚 22:00 - 23:30（低峰期）" },
          { value: "tomorrow-10", label: "明日 10:00 - 11:30（白班全员值守）" },
          { value: "hold", label: "暂缓发布，仅输出演练报告" },
        ],
      },
      {
        id: "guardrails",
        label: "熔断与回滚约束",
        type: "textarea",
        value: "接口 5xx 错误率超过 0.1% 或 P99 延迟高于 300ms 持续 2 分钟时自动触发全量回滚。",
        required: true,
        helperText: "编排主管会将该约束注入压测与值守子智能体。",
      },
      {
        id: "scopeTags",
        label: "涉及服务范围",
        type: "tags",
        value: ["账单核心", "回调网关", "对账导出"],
      },
    ],
  },
};

export interface RawOrchestrationSession {
  roomTitle: string;
  leadName: string;
  logs: {
    key: string;
    author: string;
    kind: "user" | "orchestrator" | "agent";
    body: string;
    at: string;
  }[];
  workers: {
    key: string;
    title: string;
    specialty: string;
    state: "running" | "done" | "waiting";
    task: string;
    pct: number;
  }[];
  specTitle: string;
  specGoal: string;
  specNotes: string;
}

export const RAW_ORCHESTRATION_SESSION: RawOrchestrationSession = {
  roomTitle: "Atlas 索引重建任务协作",
  leadName: "Atlas 总控节点",
  logs: [
    {
      key: "l-1",
      author: "Atlas 总控节点",
      kind: "orchestrator",
      body: "已拉起分片扫描与索引校验两个协同节点，预计 6 分钟内完成离线重建。",
      at: "09:40",
    },
  ],
  workers: [
    {
      key: "wk-scan",
      title: "分片扫描节点",
      specialty: "数据巡检",
      state: "done",
      task: "完成 16 个分片一致性校验",
      pct: 100,
    },
    {
      key: "wk-index",
      title: "索引构建节点",
      specialty: "检索加速",
      state: "running",
      task: "正在回放增量变更日志",
      pct: 72,
    },
  ],
  specTitle: "重建执行简报",
  specGoal: "完成主集群检索索引零停机切换",
  specNotes: "切换前校验召回率与 P99 查询耗时不劣化。",
};
