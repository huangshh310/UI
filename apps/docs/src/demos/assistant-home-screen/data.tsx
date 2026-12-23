import type { AssistantHomeScreenData } from "@matt-ui/screens";
import {
  BarChart3,
  BookOpen,
  Brain,
  Calendar,
  Code2,
  FileSpreadsheet,
  FolderGit2,
  Globe,
  Kanban,
  MessageSquare,
  Terminal,
  Wand2,
} from "lucide-react";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export const ASSISTANT_HOME_SHELL_DATA = APP_SHELL_SAMPLE_DATA;

export const ASSISTANT_HOME_SAMPLE_DATA: AssistantHomeScreenData = {
  greeting: "下午好！今天想先推进哪项工作？",
  placeholder: "帮我构思方案、分析数据或 @ 引用工作区文档…",
  tools: [
    {
      id: "web-search",
      label: "联网搜索",
      description: "实时检索公开资料与行业文档",
      icon: <Globe className="size-3.5" />,
      defaultEnabled: true,
    },
    {
      id: "deep-reason",
      label: "深度推理",
      description: "分步拆解复杂架构与数学问题",
      icon: <Brain className="size-3.5" />,
    },
    {
      id: "code-exec",
      label: "代码执行",
      description: "在隔离沙箱中运行脚本与验证数据",
      icon: <Terminal className="size-3.5" />,
    },
  ],
  models: [
    {
      id: "nova-auto",
      name: "Auto",
      badge: "推荐",
      description: "按任务复杂度自动调度最优模型",
    },
    {
      id: "nova-pro-4",
      name: "Nova Pro 4",
      badge: "旗舰",
      description: "均衡质量与长上下文，适合综合研发与分析",
    },
    {
      id: "nova-fast",
      name: "Nova Fast",
      badge: "极速",
      description: "低延迟响应，适合快速润色与摘要",
    },
  ],
  apps: [
    {
      id: "app-docs",
      name: "知识库",
      description: "检索产品规格、周报与决策记录",
      icon: <BookOpen className="size-3 text-info" />,
      connected: true,
    },
    {
      id: "app-repo",
      name: "代码仓",
      description: "读取变更记录与分支差异",
      icon: <FolderGit2 className="size-3 text-palette-orange" />,
      connected: true,
    },
    {
      id: "app-board",
      name: "看板",
      description: "查询迭代进度与阻塞任务",
      icon: <Kanban className="size-3 text-palette-purple" />,
      connected: false,
    },
    {
      id: "app-calendar",
      name: "日历",
      description: "同步评审会议日程与议程",
      icon: <Calendar className="size-3 text-palette-green" />,
      connected: false,
    },
  ],
  suggestions: [
    {
      id: "sug-kb",
      title: "企业知识库",
      description: "检索工作区已归档的产品规格、周报与决策记录。",
      prompt: "结合工作区知识库中的 Q3 经营报表，梳理核心留存率与转化漏斗变化。",
      icon: <BookOpen className="size-3.5" />,
    },
    {
      id: "sug-doc",
      title: "创建文档",
      description: "基于上下文起草技术规格或版本发布说明。",
      prompt: "基于本周研发代码仓的合并记录，起草 2.8 版本发布说明文档。",
      icon: <Code2 className="size-3.5" />,
    },
    {
      id: "sug-slides",
      title: "制作演示文稿",
      description: "按叙事结构生成季度汇报大纲与页面要点。",
      prompt: "整理一份 Q4 产品路线图季度评审演示大纲，突出核心交付里程碑。",
      icon: <Kanban className="size-3.5" />,
    },
    {
      id: "sug-table",
      title: "生成数据表",
      description: "整理结构化预算与多维度指标对比表。",
      prompt: "按日均 120 万次请求、40% 缓存命中率，生成模型分流月度算力预算表。",
      icon: <FileSpreadsheet className="size-3.5" />,
    },
    {
      id: "sug-image",
      title: "生成视觉素材",
      description: "围绕主题输出插图与社媒配图提示词。",
      prompt: "为新版本发布页设计一组浅灰白极简风格的组件插图构图方案。",
      icon: <Wand2 className="size-3.5" />,
    },
    {
      id: "sug-research",
      title: "深度调研",
      description: "汇总行业竞品方案并给出对比结论。",
      prompt: "分析多租户权限隔离的主流工程实践，并输出风险与选型对比。",
      icon: <MessageSquare className="size-3.5" />,
    },
    {
      id: "sug-chart",
      title: "数据可视化",
      description: "从原始指标提炼趋势图表与异常归因。",
      prompt: "分析过去 12 周的新增转化与留存曲线，标出拐点并提出三项优化动作。",
      icon: <BarChart3 className="size-3.5" />,
    },
  ],
};

export interface RawAssistantLaunchpad {
  userName: string;
  tagline: string;
  capabilities: { key: string; name: string; active: boolean }[];
  engines: { code: string; label: string; tier: string }[];
  connectors: { key: string; title: string; linked: boolean }[];
  starters: { id: string; heading: string; group: string; text: string }[];
}

export const RAW_ASSISTANT_LAUNCHPAD: RawAssistantLaunchpad = {
  userName: "周砚",
  tagline: "已同步 Atlas 研发与运营知识库，随时发起分析与代码任务。",
  capabilities: [
    { key: "search", name: "实时检索", active: true },
    { key: "sandbox", name: "沙箱执行", active: false },
  ],
  engines: [
    { code: "atlas-core", label: "Atlas Core", tier: "默认" },
    { code: "atlas-coder", label: "Atlas Coder", tier: "研发" },
  ],
  connectors: [
    { key: "wiki", title: "研发百科", linked: true },
    { key: "issue", title: "缺陷追踪", linked: true },
    { key: "bi", title: "经营报表", linked: false },
  ],
  starters: [
    {
      id: "st-1",
      heading: "故障根因汇总",
      group: "运维",
      text: "根据昨夜告警日志整理核心故障时间线与根因假设",
    },
    {
      id: "st-2",
      heading: "接口压测脚本",
      group: "研发",
      text: "为查询接口编写并发压测脚本并设定 P99 延迟阈值",
    },
  ],
};
