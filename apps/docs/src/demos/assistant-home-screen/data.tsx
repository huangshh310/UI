import type { AssistantHomeScreenData } from "@matt-ui/ui";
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
  greetingEyebrow: "Nova 智能工作台 · 2026 Q4",
  greeting: "你好，林澈，今天想先推进哪项工作？",
  subtitle: "支持联网检索、深度推理与沙箱执行，并可按需接入团队知识库与代码仓库。",
  placeholder: "描述目标、粘贴日志或 @ 引用知识库文档…",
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
    {
      id: "kb-retrieval",
      label: "知识库检索",
      description: "优先召回工作区已归档文档",
      icon: <BookOpen className="size-3.5" />,
      defaultEnabled: true,
    },
  ],
  models: [
    {
      id: "nova-pro-4",
      name: "Nova Pro 4",
      badge: "旗舰",
      description: "均衡质量与长上下文，适合综合研发与分析",
    },
    {
      id: "nova-reasoner",
      name: "Nova Reasoner",
      badge: "推理",
      description: "专注架构推演、代码审查与多步规划",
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
      name: "知识库文档",
      description: "检索产品规格、周报与决策记录",
      icon: <BookOpen className="size-3.5" />,
      connected: true,
    },
    {
      id: "app-repo",
      name: "研发代码仓",
      description: "读取变更记录与分支差异",
      icon: <FolderGit2 className="size-3.5" />,
      connected: true,
    },
    {
      id: "app-board",
      name: "项目看板",
      description: "查询迭代进度与阻塞任务",
      icon: <Kanban className="size-3.5" />,
      connected: false,
    },
    {
      id: "app-calendar",
      name: "企业日历",
      description: "同步评审会议日程与议程",
      icon: <Calendar className="size-3.5" />,
      connected: false,
    },
    {
      id: "app-chat",
      name: "团队通讯",
      description: "汇总频道讨论结论与待办",
      icon: <MessageSquare className="size-3.5" />,
      connected: false,
    },
  ],
  suggestions: [
    {
      id: "sug-q4-review",
      title: "季度经营指标复盘",
      category: "数据分析",
      description: "汇总留存率、转化漏斗与异常波动归因，输出高管摘要。",
      prompt: "结合知识库中的 Q3 经营报表，梳理核心留存率与转化漏斗变化，并列出三项优先改进动作。",
      icon: <BarChart3 className="size-4" />,
    },
    {
      id: "sug-api-audit",
      title: "支付接口幂等审查",
      category: "工程研发",
      description: "检查重试策略、锁粒度与回调状态机，输出风险清单。",
      prompt: "分析当前订单支付模块的回调处理流程，核对幂等键设计与并发竞态隐患，并给出修复方案。",
      icon: <Code2 className="size-4" />,
    },
    {
      id: "sug-release-note",
      title: "生成版本发布说明",
      category: "产品文档",
      description: "按功能亮点、破坏性变更与升级指南整理发版公告。",
      prompt: "基于本周研发代码仓的合并记录，起草面向客户与内部支持团队的 2.8 版本发布说明。",
      icon: <Wand2 className="size-4" />,
    },
    {
      id: "sug-budget-sheet",
      title: "算力成本测算表",
      category: "数据分析",
      description: "按调用量、缓存命中率与模型分级测算下季度月度成本。",
      prompt: "按日均 120 万次请求、40% 缓存命中率，建立旗舰与轻量模型分流方案的月度算力预算表。",
      icon: <FileSpreadsheet className="size-4" />,
    },
    {
      id: "sug-rfc-draft",
      title: "多租户权限 RFC 草案",
      category: "工程研发",
      description: "起草角色继承、审计日志与数据隔离边界的技术方案。",
      prompt: "撰写工作区多租户权限隔离技术方案草案，覆盖数据层过滤、策略缓存与审计追踪要求。",
      icon: <BookOpen className="size-4" />,
    },
    {
      id: "sug-meeting-prep",
      title: "周会阻塞项梳理",
      category: "团队协作",
      description: "提取跨部门依赖与延期风险，生成 15 分钟会议议程。",
      prompt: "整理当前迭代高优先级任务的阻塞点与跨团队依赖，输出一份 15 分钟研发周会讨论议程。",
      icon: <Kanban className="size-4" />,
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
