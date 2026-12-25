import type { ComponentDoc } from "./registry.types";

export const INTEGRATION_SETTINGS_DOC: ComponentDoc = {
  slug: "integration-settings",
  name: "Integration Settings",
  description:
    "集成服务配置卡片：顶部提供同步启停开关与状态副标题，主体依次承载 API 密钥生成与掩码显隐复制、站点域名格式校验与可搜索时区选择器，草稿变更时平滑展开底部未保存更改操作栏。",
  category: "forms",
  registryName: "integration-settings",
  createdAt: "2026-12-25",
  usage: `import { IntegrationSettings, type IntegrationSettingsValues } from "@/components/ui/integration-settings";

export function StoreIntegration({ onSave }: { onSave: (v: IntegrationSettingsValues) => Promise<void> }) {
  return (
    <IntegrationSettings
      name="线上商城店铺"
      count={128}
      meta="连接于 2026年3月4日 09:12"
      defaultValues={{
        enabled: true,
        siteUrl: "mall.nova.example",
        timeZone: "(GMT +08:00) 上海",
        apiKey: "",
      }}
      siteHint="来自「设置 › 域名管理」的主站点域名"
      onSave={onSave}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 线上商城店铺配置卡片（默认）",
      description:
        'surface="clean" 默认样式：演示顶部开关折叠主体、生成并复制 API 密钥、站点域名实时校验、时区搜索选择与底部未保存更改条。',
      file: "integration-settings/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic · 双层托盘与预置掩码密钥",
      description:
        'surface="classic" 外层托盘与清晰边框样式，预置已遮罩的 API 密钥与「(GMT +01:00) 柏林」时区。',
      file: "integration-settings/classic.tsx",
      directory: false,
    },
    {
      slug: "controlled",
      name: "受控 · 异步保存与自定义密钥生成",
      description:
        "通过 values、onToggle、onGenerateKey 与异步 onSave 将配置纳入外部状态，并在下方实时展示最近一次保存结果。",
      file: "integration-settings/controlled.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "name",
      type: "string",
      defaultValue: "必填",
      description: "集成服务名称，同时用作卡片无障碍名称与无 logo 时的首字符回退。",
    },
    {
      name: "logo",
      type: "ReactNode",
      defaultValue: "服务名首字符",
      description: "头部 40×40px 圆角图标位的内容。",
    },
    {
      name: "count / meta",
      type: "number / string",
      defaultValue: "—",
      description: "名称旁的等宽数字计数徽章与副标题连接时间；开关关闭时副标题自动切换为暂停文案。",
    },
    {
      name: "values / defaultValues",
      type: "Partial<IntegrationSettingsValues>",
      defaultValue: "enabled: true",
      description: "受控或非受控的集成设置值（enabled、apiKey、siteUrl、timeZone）。",
    },
    {
      name: "siteHint",
      type: "string",
      defaultValue: "—",
      description: "站点域名有效时展示在输入框下方的辅助说明文案。",
    },
    {
      name: "timeZones",
      type: "readonly string[]",
      defaultValue: "14 项中文 GMT 时区",
      description: "供时区选择器搜索与选用的时区选项列表。",
    },
    {
      name: "onGenerateKey",
      type: "() => string | Promise<string>",
      defaultValue: "内置演示密钥生成",
      description: "点击生成或重新生成 API 密钥时触发，支持返回 Promise。",
    },
    {
      name: "onSave / onDiscard / onToggle",
      type: "(values) => void | Promise<void> / () => void / (enabled) => void",
      defaultValue: "—",
      description: "保存草稿、放弃更改与顶部同步开关切换回调。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用开关、输入框、时区选择器与全部操作按钮。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉表面风格：通透白卡（clean）或双层托盘（classic）。",
    },
    {
      name: "labels",
      type: "Partial<IntegrationSettingsLabels>",
      defaultValue: "简体中文默认文案",
      description: "覆盖暂停提示、API 密钥操作、域名报错、时区搜索与保存栏的全部文案。",
    },
  ],
  accessibility: [
    "卡片根节点使用原生 <section aria-label>，头部同步开关使用原生 <button role='switch' aria-checked>，密钥提示与未保存状态使用原生 <output>。",
    "关闭同步开关时，主体表单区通过 inert 移出键盘焦点流，防止聚焦进入已折叠控件。",
    "站点域名输入框关联 <label>、aria-invalid 与 role='alert' 报错文案；域名无效时自动禁用保存按钮。",
    "时区选择器通过 aria-expanded、aria-controls 与 <ul>/<li>/<button aria-pressed> 组织选项，按 Escape 关闭后焦点自动归还触发按钮。",
  ],
};
