import type { PromptExplorerScreenData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const PROMPT_EXPLORER_SAMPLE_DATA: PromptExplorerScreenData = {
  title: "AI 搜索提示词洞察",
  subtitle:
    "输入核心主题并结合地区与模型筛选，实时追踪相关用户提问的月度搜索量、趋势斜率与飙升榜单。",
  badge: "AI 搜索洞察",
  initialQuery: "企业知识库",
  regions: [
    { id: "all", label: "全部地区" },
    { id: "cn", label: "中国大陆" },
    { id: "apac", label: "亚太" },
    { id: "na", label: "北美" },
  ],
  models: [
    { id: "all", label: "全部检索引擎" },
    { id: "general", label: "通用问答模型" },
    { id: "reasoning", label: "深度推理模型" },
    { id: "realtime", label: "实时联网模型" },
  ],
  relatedPrompts: [
    {
      id: "rel-tenant",
      prompt: "企业知识库如何实现多租户权限隔离与文档级审计？",
      monthlyVolume: 24800,
      growthPercent: 52,
      intent: "架构选型",
      category: "企业知识库",
      monthlyTrend: [
        { month: "7月", volume: 12400 },
        { month: "8月", volume: 14900 },
        { month: "9月", volume: 17100 },
        { month: "10月", volume: 19600 },
        { month: "11月", volume: 22100 },
        { month: "12月", volume: 24800 },
      ],
    },
    {
      id: "rel-sync",
      prompt: "企业知识库增量文档变更后如何缩短检索索引延迟？",
      monthlyVolume: 16300,
      growthPercent: 28,
      intent: "性能优化",
      category: "企业知识库",
      monthlyTrend: [
        { month: "7月", volume: 10200 },
        { month: "8月", volume: 11800 },
        { month: "9月", volume: 12900 },
        { month: "10月", volume: 14100 },
        { month: "11月", volume: 15200 },
        { month: "12月", volume: 16300 },
      ],
    },
    {
      id: "rel-citation",
      prompt: "AI 客服回答如何绑定原文引用并避免幻觉越界？",
      monthlyVolume: 13900,
      growthPercent: 41,
      intent: "质量治理",
      category: "企业知识库",
      bookmarked: true,
      monthlyTrend: [
        { month: "7月", volume: 7600 },
        { month: "8月", volume: 8900 },
        { month: "9月", volume: 9800 },
        { month: "10月", volume: 11200 },
        { month: "11月", volume: 12500 },
        { month: "12月", volume: 13900 },
      ],
    },
    {
      id: "rel-cost",
      prompt: "私有化向量检索与托管知识服务的年度总成本对比",
      monthlyVolume: 9400,
      growthPercent: -6,
      intent: "成本评估",
      category: "企业知识库",
      monthlyTrend: [
        { month: "7月", volume: 10800 },
        { month: "8月", volume: 10500 },
        { month: "9月", volume: 10200 },
        { month: "10月", volume: 9900 },
        { month: "11月", volume: 9600 },
        { month: "12月", volume: 9400 },
      ],
    },
  ],
  popularPrompts: [
    {
      id: "pop-design-system",
      prompt: "多框架 UI 组件平台如何统一共享无障碍交互内核？",
      monthlyVolume: 38400,
      growthPercent: 19,
      category: "前端架构",
    },
    {
      id: "pop-agent-eval",
      prompt: "企业级智能体上线前需要覆盖哪些自动化回归评测指标？",
      monthlyVolume: 29100,
      growthPercent: 34,
      category: "AI 工程",
    },
    {
      id: "pop-token-contrast",
      prompt: "深浅双主题语义设计变量如何保障 WCAG AA 对比度？",
      monthlyVolume: 21700,
      growthPercent: 15,
      category: "设计系统",
    },
  ],
  risingPrompts: [
    {
      id: "rise-geo-share",
      prompt: "生成式检索中的品牌引用占比如何按主题持续监测？",
      monthlyVolume: 18600,
      growthPercent: 142,
      category: "AI 搜索",
      bookmarked: true,
    },
    {
      id: "rise-handoff-sla",
      prompt: "AI 客服低置信度转接人工队列的最佳阈值如何设定？",
      monthlyVolume: 12900,
      growthPercent: 96,
      category: "智能客服",
    },
    {
      id: "rise-source-registry",
      prompt: "源码分发组件 Registry 如何锁定精确依赖版本防投毒？",
      monthlyVolume: 11200,
      growthPercent: 84,
      category: "供应链安全",
    },
  ],
};

export interface RawPromptInsightsPayload {
  title: string;
  keyword: string;
  regions: { code: string; name: string }[];
  engines: { code: string; name: string }[];
  related: { id: string; query: string; volume: number; mom: number; tag: string }[];
  trending: { id: string; query: string; volume: number; mom: number }[];
}

export const RAW_PROMPT_INSIGHTS_PAYLOAD: RawPromptInsightsPayload = {
  title: "运维检索词洞察看板",
  keyword: "可观测性",
  regions: [
    { code: "all", name: "全球节点" },
    { code: "cn", name: "华东节点" },
  ],
  engines: [
    { code: "all", name: "全部模型" },
    { code: "ops-llm", name: "运维问答模型" },
  ],
  related: [
    {
      id: "ops-1",
      query: "分布式链路追踪采样率与存储成本如何平衡？",
      volume: 14200,
      mom: 38,
      tag: "方案评测",
    },
    {
      id: "ops-2",
      query: "核心网关 P99 延迟抖动时的自动根因定位步骤",
      volume: 10900,
      mom: 64,
      tag: "故障排查",
    },
  ],
  trending: [
    {
      id: "ops-t1",
      query: "基于变更轨迹的自动回滚演练清单如何设计？",
      volume: 8600,
      mom: 112,
    },
  ],
};
