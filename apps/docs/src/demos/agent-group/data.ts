import type { AgentGroupData, GroupAgent, GroupAgentState, GroupMessage } from "@matt-ui/motion";

export const PRICING_LEAD: GroupAgent = {
  id: "orchestrator",
  name: "主控编排",
  color: "var(--ui-palette-blue)",
};

const BASE_AGENTS: readonly Omit<GroupAgent, "state">[] = [
  {
    id: "research",
    name: "竞品调研",
    task: "汇总行业主流套餐梯度与权益边界",
    color: "var(--ui-palette-teal)",
  },
  {
    id: "naming",
    name: "方案命名",
    task: "敲定基础版、专业版与企业版命名",
    color: "var(--ui-palette-purple)",
  },
  {
    id: "billing",
    name: "年付开关",
    task: "校验按月/按年计费折扣联动逻辑",
    color: "var(--ui-palette-amber)",
  },
  {
    id: "chart",
    name: "对比图表",
    task: "生成核心功能配额矩阵对照表",
    color: "var(--ui-palette-green)",
  },
  {
    id: "citation",
    name: "来源引用",
    task: "标注公开价格与服务条款核验出处",
    color: "var(--ui-palette-orange)",
  },
  {
    id: "l10n",
    name: "多语校对",
    task: "核对多币种符号与本地化排版细节",
    color: "var(--ui-palette-pink)",
  },
];

interface ProgressFrame {
  states: readonly GroupAgentState[];
  message: GroupMessage;
}

const PROGRESS_FRAMES: readonly ProgressFrame[] = [
  {
    states: ["done", "working", "queued", "queued", "queued", "queued"],
    message: {
      from: "research",
      to: "naming",
      text: "已完成 12 套公开套餐抽样，建议保留三档梯度以降低决策负担。",
    },
  },
  {
    states: ["done", "done", "working", "queued", "queued", "queued"],
    message: {
      from: "naming",
      to: "billing",
      text: "三档命名已定稿，请同步核对按年订阅八折角标与换算文案。",
    },
  },
  {
    states: ["done", "done", "done", "working", "queued", "queued"],
    message: {
      from: "chart",
      to: "orchestrator",
      text: "功能矩阵对照表已对齐 18 项权益，正在核验企业版并发配额行。",
    },
  },
  {
    states: ["done", "done", "done", "done", "working", "queued"],
    message: {
      from: "citation",
      to: "orchestrator",
      text: "已为全部 SLA 承诺与计费说明补全可追溯文档锚点。",
    },
  },
  {
    states: ["done", "done", "done", "done", "done", "working"],
    message: {
      from: "l10n",
      to: "orchestrator",
      text: "正在复核简体中文、英文与日文版本的千分位与税费注释。",
    },
  },
];

export const AGENT_GROUP_FRAMES: readonly AgentGroupData[] = PROGRESS_FRAMES.map((frame) => ({
  title: "定价页发布",
  lead: PRICING_LEAD,
  agents: BASE_AGENTS.map((agent, idx) => ({
    ...agent,
    state: frame.states[idx] ?? "queued",
  })),
  message: frame.message,
}));

export const AGENT_GROUP_SAMPLE_DATA: AgentGroupData = AGENT_GROUP_FRAMES[2]!;

export const AGENT_GROUP_LARGE_DATA: AgentGroupData = {
  title: "季度大促发布编组",
  lead: PRICING_LEAD,
  agents: [
    ...AGENT_GROUP_SAMPLE_DATA.agents,
    {
      id: "perf",
      name: "性能压测",
      task: "验证首屏静态资源体积与缓存命中",
      state: "working",
      color: "var(--ui-palette-cyan)",
    },
    {
      id: "a11y",
      name: "无障碍审计",
      task: "检查键盘焦点环与浅深主题对比度",
      state: "done",
      color: "var(--ui-palette-red)",
    },
    {
      id: "analytics",
      name: "埋点校验",
      task: "确认转化漏斗与年付切换事件上报",
      state: "queued",
      color: "var(--ui-palette-blue)",
    },
    {
      id: "rollback",
      name: "灰度守卫",
      task: "准备流量切分阈值与一键回滚预案",
      state: "queued",
      color: "var(--ui-palette-teal)",
    },
  ],
  message: {
    from: "perf",
    to: "orchestrator",
    text: "核心样式与首屏脚本压测达标，等待多语校对完成后进入灰度放量。",
  },
};
