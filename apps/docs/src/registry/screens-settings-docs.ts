/**
 * 第 4 批：9 套系统设置屏幕模板文档定义。
 */
import type { ComponentDoc } from "./registry.types";
import { createScreenDoc } from "./screen-doc-builder";

export const SCREEN_SETTINGS_DOCS: ComponentDoc[] = [
  createScreenDoc({
    slug: "settings-preferences-screen",
    name: "Settings / Preferences",
    exportName: "SettingsPreferencesScreen",
    dataType: "SettingsPreferencesScreenData",
    description:
      "个人偏好设置页：带设置侧栏的默认模型（含 Auto）、语言外观、对话工具瓷砖、系统指令与记忆管理。",
    extraApi: [
      {
        name: "onSelectModel",
        type: "(modelId: string) => void",
        defaultValue: "—",
        description: "切换默认模型时触发。",
      },
      {
        name: "onToggleTool",
        type: "(toolId: string, enabled: boolean) => void",
        defaultValue: "—",
        description: "开关对话工具瓷砖时触发。",
      },
      {
        name: "onSaveInstructions",
        type: "(instructions: string) => void",
        defaultValue: "—",
        description: "保存自定义指令时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "settings-notifications-screen",
    name: "Settings / Notifications",
    exportName: "SettingsNotificationsScreen",
    dataType: "SettingsNotificationsScreenData",
    description:
      "通知设置页：每日摘要时间设置、按事件类型配置邮件/移动/双端/仅收件箱矩阵表与夜间免打扰时段。",
    extraApi: [
      {
        name: "onSaveDigest",
        type: "(config: SettingsNotificationsDigestConfig) => void",
        defaultValue: "—",
        description: "保存每日摘要配置时触发。",
      },
      {
        name: "onChangeChannel",
        type: "(categoryId: string, channel: SettingsNotificationChannel) => void",
        defaultValue: "—",
        description: "变更单类通知推送渠道时触发。",
      },
      {
        name: "onChangeQuietHours",
        type: "(config: SettingsNotificationsQuietHoursConfig) => void",
        defaultValue: "—",
        description: "保存夜间静默时段配置时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "settings-privacy-screen",
    name: "Settings / Privacy",
    exportName: "SettingsPrivacyScreen",
    dataType: "SettingsPrivacyScreenData",
    description:
      "隐私与数据控制页：分析与训练授权开关、活跃会话注销、公开分享链接管理及带二次确认的数据删除。",
    extraApi: [
      {
        name: "onTogglePreference",
        type: "(id: string, enabled: boolean) => void",
        defaultValue: "—",
        description: "切换隐私授权开关时触发。",
      },
      {
        name: "onRevokeSession",
        type: "(sessionId: string) => void",
        defaultValue: "—",
        description: "注销活跃设备会话时触发。",
      },
      {
        name: "onDeleteAllChats",
        type: "() => void",
        defaultValue: "—",
        description: "确认删除全部对话记录时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "settings-billing-screen",
    name: "Settings / Billing",
    exportName: "SettingsBillingScreen",
    dataType: "SettingsBillingScreenData",
    description:
      "账单与订阅设置页：当前套餐与配额进度、月/年付方案切换与附加包、账单地址支付方式与发票记录。",
    extraApi: [
      {
        name: "onSelectPlan",
        type: "(planId: string, cycle: SettingsBillingCycle) => void",
        defaultValue: "—",
        description: "选择订阅方案时触发。",
      },
      {
        name: "onToggleAddon",
        type: "(addonId: string, enabled: boolean) => void",
        defaultValue: "—",
        description: "开关附加功能包时触发。",
      },
      {
        name: "onDownloadInvoice",
        type: "(invoiceId: string) => void",
        defaultValue: "—",
        description: "下载历史发票时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "settings-general-screen",
    name: "Settings / General",
    exportName: "SettingsGeneralScreen",
    dataType: "SettingsGeneralScreenData",
    description:
      "工作区通用设置页：图标字标、名称与地址配置行、面向助手的企业上下文与输入名称确认的删除区。",
    extraApi: [
      {
        name: "onSaveWorkspace",
        type: "(payload: SettingsGeneralWorkspacePayload) => void",
        defaultValue: "—",
        description: "保存工作区基础信息时触发。",
      },
      {
        name: "onSaveContext",
        type: "(payload: SettingsGeneralContextPayload) => void",
        defaultValue: "—",
        description: "保存企业背景上下文时触发。",
      },
      {
        name: "onDeleteWorkspace",
        type: "() => void",
        defaultValue: "—",
        description: "名称核验通过后删除工作区时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "settings-profile-screen",
    name: "Settings / Profile",
    exportName: "SettingsProfileScreen",
    dataType: "SettingsProfileScreenData",
    description:
      "个人资料设置页：头像/姓名/角色/邮箱编辑行、时区与时间偏好、个人助手上下文及密码更新校验。",
    extraApi: [
      {
        name: "onSaveProfile",
        type: "(payload: SettingsProfileSavePayload) => void",
        defaultValue: "—",
        description: "保存个人基础信息时触发。",
      },
      {
        name: "onSaveTimePreferences",
        type: "(payload: SettingsProfileTimePreferencesPayload) => void",
        defaultValue: "—",
        description: "保存时区与时间偏好时触发。",
      },
      {
        name: "onUpdatePassword",
        type: "(payload: SettingsProfilePasswordUpdatePayload) => void",
        defaultValue: "—",
        description: "提交密码修改时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "settings-teams-screen",
    name: "Settings / Teams",
    exportName: "SettingsTeamsScreen",
    dataType: "SettingsTeamsScreenData",
    description:
      "成员与团队设置页：席位一览、搜索与角色筛选、邀请导出、成员表多选批量变更与团队分组管理。",
    extraApi: [
      {
        name: "onInviteMember",
        type: "(payload: SettingsTeamsInvitePayload) => void",
        defaultValue: "—",
        description: "发送新成员邀请时触发。",
      },
      {
        name: "onBulkRoleChange",
        type: "(memberIds: readonly string[], role: string) => void",
        defaultValue: "—",
        description: "批量修改所选成员角色时触发。",
      },
      {
        name: "onCreateTeam",
        type: "(payload: SettingsTeamsCreateTeamPayload) => void",
        defaultValue: "—",
        description: "新建团队分组时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "settings-models-screen",
    name: "Settings / Models",
    exportName: "SettingsModelsScreen",
    dataType: "SettingsModelsScreenData",
    description:
      "模型配置设置页：默认对话与图像模型、按托管地区分组的模型开关、自定义推理端点与自有 API Key。",
    extraApi: [
      {
        name: "onChangeDefaults",
        type: "(defaults: SettingsModelsDefaults) => void",
        defaultValue: "—",
        description: "保存默认对话与图像模型时触发。",
      },
      {
        name: "onToggleModel",
        type: "(modelId: string, enabled: boolean) => void",
        defaultValue: "—",
        description: "启用或禁用单个模型时触发。",
      },
      {
        name: "onAddEndpoint",
        type: "(payload: SettingsModelsAddEndpointPayload) => void",
        defaultValue: "—",
        description: "新增自定义模型端点时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "settings-security-screen",
    name: "Settings / Security",
    exportName: "SettingsSecurityScreen",
    dataType: "SettingsSecurityScreenData",
    description:
      "安全与访问控制页：企业域名验证、SSO 与两步验证策略、IP CIDR 白名单及二次确认强制全员下线。",
    extraApi: [
      {
        name: "onVerifyDomain",
        type: "(domainId: string) => void",
        defaultValue: "—",
        description: "触发企业域名归属验证时触发。",
      },
      {
        name: "onTogglePolicy",
        type: "(policyId: string, enabled: boolean) => void",
        defaultValue: "—",
        description: "切换 SSO 或 2FA 登录规则时触发。",
      },
      {
        name: "onSignOutAll",
        type: "() => void",
        defaultValue: "—",
        description: "二次确认强制全部成员下线时触发。",
      },
    ],
  }),
];
