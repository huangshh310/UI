/**
 * SettingsPreferencesScreen 展示站示例共用数据。
 */
import type { SettingsPreferencesScreenData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const SETTINGS_PREFERENCES_SAMPLE_DATA: SettingsPreferencesScreenData = {
  title: "偏好设置",
  subtitle: "统一配置默认对话模型、界面语言、外观主题、扩展工具能力与助手长期记忆。",
  settingsNavTitle: "系统设置",
  activeSettingsSection: "preferences",
  settingsSections: [
    { id: "preferences", label: "偏好设置", group: "个人设置" },
    { id: "notifications", label: "通知设置", group: "个人设置", badge: "4" },
    { id: "privacy", label: "隐私与数据", group: "个人设置" },
    { id: "workspace", label: "工作区通用", group: "工作区" },
    { id: "members", label: "成员与角色", group: "工作区", badge: "12" },
    { id: "billing", label: "账单与配额", group: "工作区" },
  ],
  selectedModelId: "auto",
  models: [
    {
      id: "auto",
      name: "Auto",
      description: "结合提示词长度、工具调用与任务复杂度自动路由至最优推理模型。",
      isAuto: true,
      badge: "推荐",
      latencyHint: "动态匹配",
    },
    {
      id: "nova-pro",
      name: "Nova Pro",
      description: "适合跨文档综述、复杂架构设计与长上下文代码审阅。",
      badge: "深度推理",
      latencyHint: "1.4s 首字",
    },
    {
      id: "nova-fast",
      name: "Nova Fast",
      description: "低延迟日常问答、草稿改写与结构化字段提取。",
      badge: "低时延",
      latencyHint: "0.4s 首字",
    },
    {
      id: "nova-coder",
      name: "Nova Coder",
      description: "针对多文件重构、单测编写与静态类型诊断优化。",
      badge: "工程专精",
      latencyHint: "0.9s 首字",
    },
  ],
  selectedLanguageId: "zh-CN",
  languages: [
    { id: "zh-CN", label: "简体中文", nativeLabel: "中国大陆" },
    { id: "zh-TW", label: "繁體中文", nativeLabel: "台灣" },
    { id: "en-US", label: "English", nativeLabel: "United States" },
    { id: "ja-JP", label: "日本語", nativeLabel: "日本" },
  ],
  themeMode: "system",
  tools: [
    {
      id: "web-search",
      name: "联网检索",
      description: "实时查询公开资料并在回复中保留可核验的来源链接。",
      enabled: true,
      badge: "常用",
      iconKey: "search",
    },
    {
      id: "code-sandbox",
      name: "代码沙箱",
      description: "在隔离环境中执行脚本运算、表格清洗与图表验证。",
      enabled: true,
      iconKey: "code",
    },
    {
      id: "canvas",
      name: "协作画布",
      description: "针对长文与代码稿开启分栏协同编辑与逐段修订视图。",
      enabled: true,
      iconKey: "canvas",
    },
    {
      id: "voice",
      name: "实时语音",
      description: "启用低时延语音输入与播报，适合移动端快速口述任务。",
      enabled: false,
      badge: "Beta",
      iconKey: "voice",
    },
  ],
  customInstructions:
    "请使用简洁平实的技术文档风格作答：先给出结论与关键假设，再按步骤列出可执行方案；所有指标保留单位与统计口径。",
  instructionsMaxLength: 1200,
  instructionsUpdatedAt: "上次保存于 2 天前",
  memories: [
    {
      id: "pref-mem-1",
      content: "研发周报与评审纪要默认使用简体中文，时间范围统一按周一至周日汇总。",
      category: "输出风格",
      updatedAt: "3 天前",
      source: "周报模板对话",
      sourceHref: "https://docs.nova.example/weekly-guide",
    },
    {
      id: "pref-mem-2",
      content: "前端方案评审需优先核对无障碍焦点环、对比度阈值与零运行时依赖约束。",
      category: "工程基线",
      updatedAt: "上周",
      source: "组件规范讨论",
    },
    {
      id: "pref-mem-3",
      content: "常用工作时区为 Asia/Shanghai（UTC+8），排期估算默认排除法定节假日。",
      category: "工作习惯",
      updatedAt: "2 周前",
      source: "个人资料补充",
    },
  ],
};

export interface RawUserPreferencesProfile {
  pageTitle: string;
  activeMenu: string;
  menus: { key: string; name: string; category: string }[];
  defaultModel: string;
  availableModels: { key: string; label: string; summary: string; smartRoute?: boolean }[];
  locale: string;
  locales: { code: string; name: string }[];
  colorScheme: "system" | "light" | "dark";
  capabilities: { key: string; title: string; detail: string; active: boolean }[];
  systemPrompt: string;
  notes: { id: string; text: string; tag: string; savedAt: string }[];
}

export const RAW_USER_PREFERENCES_PROFILE: RawUserPreferencesProfile = {
  pageTitle: "工作台个人偏好",
  activeMenu: "pref",
  menus: [
    { key: "pref", name: "个人偏好", category: "账户" },
    { key: "notify", name: "消息提醒", category: "账户" },
    { key: "privacy", name: "数据与隐私", category: "安全" },
  ],
  defaultModel: "auto",
  availableModels: [
    {
      key: "auto",
      label: "Auto 智能路由",
      summary: "根据上下文与任务类型自动选择均衡模型。",
      smartRoute: true,
    },
    {
      key: "atlas-deep",
      label: "Atlas Deep",
      summary: "面向复杂规划、长文核对与跨表数据分析。",
    },
  ],
  locale: "zh-CN",
  locales: [
    { code: "zh-CN", name: "简体中文" },
    { code: "en-US", name: "English" },
  ],
  colorScheme: "dark",
  capabilities: [
    { key: "search", title: "联网检索", detail: "自动补充最新公开文档引用", active: true },
    { key: "sandbox", title: "脚本沙箱", detail: "运行隔离的数据核算脚本", active: true },
  ],
  systemPrompt: "优先使用结构化列表呈现分析结论，明确列出阻塞项与负责人。",
  notes: [
    {
      id: "n-1",
      text: "接口变更说明需同步给出向后兼容策略与回滚方案。",
      tag: "发布规范",
      savedAt: "昨天",
    },
  ],
};
