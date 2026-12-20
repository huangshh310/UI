import type { ComponentDoc } from "./registry.types";

export const SETTINGS_BLOCK_DOC: ComponentDoc = {
  slug: "settings-block",
  name: "Settings Block",
  description:
    "由 Card、SpringSelect、DrawCheckbox、AvatarStack 与 Button 组合的工作区设置区块。区域与成员由使用者经 data / adapter 提供，偏好值支持受控与非受控，内置脏状态追踪、一键重置与加载 / 空 / 错误状态。",
  category: "blocks",
  registryName: "settings-block",
  usage: `import { SettingsBlock, type SettingsBlockData } from "@/components/ui/settings-block";

// 业务接口返回的原始结构，字段命名由你的后端决定
interface WorkspaceResponse {
  zones: { code: string; city: string; latencyMs: number }[];
  publishers: { uid: string; name: string; online: boolean }[];
}

const toSettingsData = (res: WorkspaceResponse): SettingsBlockData => ({
  regions: res.zones.map((z) => ({ value: z.code, label: z.city, badge: \`\${z.latencyMs}ms\` })),
  members: res.publishers.map((p) => ({
    id: p.uid,
    name: p.name,
    status: p.online ? "online" : "offline",
  })),
});

export function WorkspaceSettings({ response, isLoading, error, refetch, settings, saveSettings }: {
  response?: WorkspaceResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  settings?: { region: string; releaseAlert: boolean; auditAlert: boolean };
  saveSettings: (value: { region: string; releaseAlert: boolean; auditAlert: boolean }) => void;
}) {
  return (
    <SettingsBlock
      title="工作区偏好设置"
      data={response}
      adapter={toSettingsData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      defaultValue={settings}
      onSave={saveSettings}
    />
  );
}`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "basic",
      name: "工作区偏好设置面板",
      description: "清晰发丝分节、带节点延迟的边缘区域选择、在线成员头像叠放与右侧复选通知开关。",
      file: "settings-block/basic.tsx",
    },
    {
      slug: "production",
      name: "监听保存回调的生产偏好面板",
      description:
        "受控模式：value / onValueChange 由页面持有偏好值，onSave 回显保存摘要，修改后自动出现重置入口。",
      file: "settings-block/production.tsx",
      directory: false,
    },
    {
      slug: "sectioned",
      name: "分节卡片组与自定义默认区域",
      description:
        '通过 variant="sectioned" 将区域、成员与通知拆分为层次清晰的子卡片组，适配复杂控制台设置页。',
      file: "settings-block/sectioned.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "加载、空与错误状态",
      description: "切换数据状态：加载骨架、空态与带重试的错误态，标题区域始终可见。",
      file: "settings-block/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "adapter 接入后端结构",
      description:
        "后端返回 edgeZones / publishers 原始结构，经 adapter 转换为区域与成员，并以 labels 切换英文文案。",
      file: "settings-block/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "SettingsBlockData | TSource",
      defaultValue: "—",
      description:
        "区域选项与协作成员：{ regions: SettingsBlockRegion[]; members: SettingsBlockMember[] }；提供 adapter 时可传入任意接口结构。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => SettingsBlockData",
      defaultValue: "—",
      description: "把业务接口数据转换为 SettingsBlockData。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按数据推导",
      description: "数据状态；省略时 regions 与 members 均为空推导为 empty。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误态展示的错误信息。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态显示重试按钮。",
    },
    {
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "—",
      description: "替换默认加载态。",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "—",
      description: "替换默认空态。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "—",
      description: "替换默认错误态。",
    },
    {
      name: "labels",
      type: "Partial<SettingsBlockLabels>",
      defaultValue: "DEFAULT_SETTINGS_BLOCK_LABELS",
      description:
        "覆盖分节标题、通知项、保存栏与数据状态文案；membersOnline、membersSummary 为 (count) => string。",
    },
    {
      name: "value",
      type: "WorkspaceSettingsState",
      defaultValue: "—",
      description:
        "受控偏好值 { region, releaseAlert, auditAlert }；外部替换为新值时同步为已保存快照。",
    },
    {
      name: "defaultValue",
      type: "Partial<WorkspaceSettingsState>",
      defaultValue: '{ region: "", releaseAlert: true, auditAlert: true }',
      description: "非受控初始偏好值。",
    },
    {
      name: "onValueChange",
      type: "(value: WorkspaceSettingsState) => void",
      defaultValue: "—",
      description: "偏好值变化回调（编辑与重置都会触发）。",
    },
    {
      name: "onSave",
      type: "(value: WorkspaceSettingsState) => void",
      defaultValue: "—",
      description: "点击保存时回调当前偏好值；未提供时不渲染保存栏。",
    },
    {
      name: "onReset",
      type: "(value: WorkspaceSettingsState) => void",
      defaultValue: "—",
      description: "恢复到上次保存的值后回调。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: "—",
      description: "设置面板标题。",
    },
    {
      name: "description",
      type: "ReactNode",
      defaultValue: "—",
      description: "设置面板副标题说明。",
    },
    {
      name: "variant",
      type: '"default" | "elevated" | "sectioned"',
      defaultValue: '"default"',
      description: "面板表面与分节卡片样式。",
    },
    {
      name: "compact",
      type: "boolean",
      defaultValue: "false",
      description: "紧凑密度模式。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根节点类名。",
    },
  ],
  accessibility: [
    "完整继承 SpringSelect、DrawCheckbox 与 AvatarStack 的键盘与屏幕阅读器语义。",
    "所有复选通知行保持完整标签关联与双主题 WCAG AA 对比度。",
    '加载态在根节点标记 aria-busy 并提供读屏文案，错误态使用 role="alert"，重试按钮可键盘操作。',
    "全部分节标题、通知项与保存栏文案可经 labels 按语言覆盖。",
  ],
};
