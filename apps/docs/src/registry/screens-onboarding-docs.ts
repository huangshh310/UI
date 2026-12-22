/**
 * 第 5 批：5 套初始化引导与 4 套 AI 搜索/分析/评测屏幕模板文档定义。
 */
import type { ComponentDoc } from "./registry.types";
import { createScreenDoc } from "./screen-doc-builder";

export const SCREEN_ONBOARDING_AND_ANALYTICS_DOCS: ComponentDoc[] = [
  createScreenDoc({
    slug: "onboarding-screen",
    name: "Onboarding",
    exportName: "OnboardingScreen",
    dataType: "OnboardingScreenData",
    description:
      "AI 工作区首次启动全流程页：步骤导航与持久检查清单，串联工作区配置、工具连接、成员邀请与首位智能体创建。",
    extraApi: [
      {
        name: "onSaveWorkspace",
        type: "(draft: OnboardingWorkspaceDraft) => void",
        defaultValue: "—",
        description: "保存工作区初始配置时触发。",
      },
      {
        name: "onToggleTool",
        type: "(toolId: string, connected: boolean) => void",
        defaultValue: "—",
        description: "切换工具连接开关时触发。",
      },
      {
        name: "onFinishOnboarding",
        type: "(summary: OnboardingCompletionSummary) => void",
        defaultValue: "—",
        description: "完成引导进入工作台时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "onboarding-website-screen",
    name: "Onboarding / Website",
    exportName: "OnboardingWebsiteScreen",
    dataType: "OnboardingWebsiteScreenData",
    description:
      "助手配置第 1 步：以芯片标签录入官网/文档/帮助中心域名，右侧知识库表格实时联动呈现抓取与索引进度。",
    extraApi: [
      {
        name: "onAddSource",
        type: "(item: OnboardingWebsiteSourceItem) => void",
        defaultValue: "—",
        description: "新增合法域名来源时触发。",
      },
      {
        name: "onRemoveSource",
        type: "(sourceId: string) => void",
        defaultValue: "—",
        description: "移除来源芯片时触发。",
      },
      {
        name: "onContinue",
        type: "(sources: readonly OnboardingWebsiteSourceItem[]) => void",
        defaultValue: "—",
        description: "确认来源进入下一步时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "onboarding-brand-screen",
    name: "Onboarding / Brand",
    exportName: "OnboardingBrandScreen",
    dataType: "OnboardingBrandScreenData",
    description:
      "助手配置第 2 步：录入企业全称与客户常用简称，支持一键采纳站点推荐别名并实时更新右侧助手身份预览卡。",
    extraApi: [
      {
        name: "onChangeBrand",
        type: "(value: OnboardingBrandValue) => void",
        defaultValue: "—",
        description: "品牌名称或简称变更时触发。",
      },
      {
        name: "onContinue",
        type: "(value: OnboardingBrandValue) => void",
        defaultValue: "—",
        description: "保存品牌信息进入下一步时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "onboarding-tone-screen",
    name: "Onboarding / Tone",
    exportName: "OnboardingToneScreen",
    dataType: "OnboardingToneScreenData",
    description:
      "助手配置第 3 步：设置助手名称、语气风格、回复长度与人工接管人，右侧实时试聊框按所选语气即时回应。",
    extraApi: [
      {
        name: "onChangeConfig",
        type: "(config: OnboardingToneConfig) => void",
        defaultValue: "—",
        description: "修改语气、长度或接管人配置时触发。",
      },
      {
        name: "onSendTestPrompt",
        type: "(prompt: string, config: OnboardingToneConfig) => void",
        defaultValue: "—",
        description: "在右侧测试对话盒发送试聊问题时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "onboarding-ready-screen",
    name: "Onboarding / Ready",
    exportName: "OnboardingReadyScreen",
    dataType: "OnboardingReadyScreenData",
    description:
      "助手配置最终步：分组总览知识来源、品牌、语气与转接规则并提供逐项编辑入口，自检通过后激活上线。",
    extraApi: [
      {
        name: "onEditSection",
        type: "(sectionId: OnboardingReadySectionId) => void",
        defaultValue: "—",
        description: "点击分组卡片编辑按钮时触发。",
      },
      {
        name: "onLaunchAssistant",
        type: "(payload: OnboardingReadyLaunchPayload) => void",
        defaultValue: "—",
        description: "激活助手进入控制台时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "prompt-explorer-screen",
    name: "AI Search / Prompt Explorer",
    exportName: "PromptExplorerScreen",
    dataType: "PromptExplorerScreenData",
    description:
      "AI 搜索提示词洞察页：柔和渐变搜索英雄区、相关提示词月度搜索量分析以及热门词与飙升趋势词浏览。",
    extraApi: [
      {
        name: "onAnalyzePrompt",
        type: "(payload: PromptExplorerAnalyzePayload) => void",
        defaultValue: "—",
        description: "提交提示词分析请求时触发。",
      },
      {
        name: "onInspectPrompt",
        type: "(promptId: string) => void",
        defaultValue: "—",
        description: "查看单条提示词趋势详情时触发。",
      },
      {
        name: "onBookmarkPrompt",
        type: "(promptId: string, bookmarked: boolean) => void",
        defaultValue: "—",
        description: "收藏或取消收藏提示词时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "brand-regions-screen",
    name: "AI Search / Regions",
    exportName: "BrandRegionsScreen",
    dataType: "BrandRegionsScreenData",
    description:
      "品牌 AI 地域洞察页：按可见度/声量份额/情感倾向分级着色的 SVG 区域世界地图与国家排行榜双向联动。",
    extraApi: [
      {
        name: "onMetricChange",
        type: "(metric: BrandRegionMetric) => void",
        defaultValue: "—",
        description: "切换可见度、声量份额或情感维度时触发。",
      },
      {
        name: "onSelectRegion",
        type: "(regionId: string) => void",
        defaultValue: "—",
        description: "点击地图区域或排行榜条目时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "analytics-screen",
    name: "Analytics",
    exportName: "AnalyticsScreen",
    dataType: "AnalyticsScreenData",
    description:
      "营收分析仪表盘：KPI 指标条、渠道营收拆解、占比结构条、可排序热销产品排行与周度营收趋势折线图。",
    extraApi: [
      {
        name: "onSelectChannel",
        type: "(channelId: string | null) => void",
        defaultValue: "—",
        description: "点击渠道筛选营收与产品列表时触发。",
      },
      {
        name: "onSelectProduct",
        type: "(productId: string) => void",
        defaultValue: "—",
        description: "选中热销产品行时触发。",
      },
      {
        name: "onExportReport",
        type: "(payload: AnalyticsExportPayload) => void",
        defaultValue: "—",
        description: "导出当前分析报表时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "evals-screen",
    name: "Evals",
    exportName: "EvalsScreen",
    dataType: "EvalsScreenData",
    description:
      "提示词评测仪表盘：各版本通过率柱状对比、可审阅采纳的 Prompt Diff 差异视图以及支持单条重跑的用例列表。",
    extraApi: [
      {
        name: "onSelectVersion",
        type: "(versionId: string) => void",
        defaultValue: "—",
        description: "切换评测版本时触发。",
      },
      {
        name: "onReviewChange",
        type: "(payload: EvalReviewChangePayload) => void",
        defaultValue: "—",
        description: "采纳或回退提示词变更时触发。",
      },
      {
        name: "onRerunCase",
        type: "(caseId: string) => void",
        defaultValue: "—",
        description: "重跑单条测试用例时触发。",
      },
    ],
  }),
];
