import type { ComponentDoc } from "./registry.types";

export const INTEGRATION_PICKER_DOC: ComponentDoc = {
  slug: "integration-picker",
  name: "Integration Picker",
  description:
    "命令菜单风格的集成目录选择器，支持按名称、分类、域名检索与全键盘切换连接态，右侧以双瓦片连接横幅与特性列表展示所选集成能力，支持 adapter 数据转换与加载 / 空 / 错误状态。",
  category: "navigation",
  registryName: "integration-picker",
  usage: `import {
  DEFAULT_INTEGRATION_PICKER_DATA,
  IntegrationPicker,
} from "@/components/ui/integration-picker";

export function WorkspaceIntegrations() {
  return (
    <IntegrationPicker
      data={DEFAULT_INTEGRATION_PICKER_DATA}
      onToggle={(id, connected) => console.log(id, connected)}
      onExplore={(id) => console.log("explore", id)}
    />
  );
}`,
  createdAt: "2026-12-25",
  specimens: [
    {
      slug: "basic",
      name: "Clean · 命令检索目录与双瓦片连接预览",
      description:
        'surface="clean" 风格：展示 Nova Studio 与 10 项企业集成服务，支持键盘循环移动、原位开关与返回、详情回调。',
      file: "integration-picker/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic · 托盘表面与直连操作模式",
      description:
        'surface="classic" + action="connect"：隐藏右上开关，通过底部主按钮直接连接或断开所选集成。',
      file: "integration-picker/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "通过 status 展示加载骨架、空态与带重试的错误态，面板标题框架保持可见。",
      file: "integration-picker/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有集成服务接口",
      description: "直接传入后端原始响应并经 adapter 转换，同时演示英文文案覆盖。",
      file: "integration-picker/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "IntegrationPickerData | TSource",
      defaultValue: "内置 10 项默认集成",
      description: "集成目录与宿主应用信息；传入空列表或未配对 adapter 响应时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => IntegrationPickerData",
      defaultValue: "—",
      description: "将自有接口数据结构转换为 IntegrationPickerData。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时按数据是否为空自动推导。",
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
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "selectedId",
      type: "string",
      defaultValue: "—",
      description: "受控的当前选中集成 ID。",
    },
    {
      name: "defaultSelected",
      type: "string",
      defaultValue: "首项 ID",
      description: "非受控的初始选中集成 ID。",
    },
    {
      name: "action",
      type: '"explore" | "connect"',
      defaultValue: '"explore"',
      description: "详情操作模式：explore 显示开关与详情按钮，connect 由底部主按钮直接切换连接。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉表面风格。",
    },
    {
      name: "labels",
      type: "Partial<IntegrationPickerLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖搜索占位、分组标题、按钮与统计文案。",
    },
    {
      name: "onSelectChange",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "切换当前选中集成时触发。",
    },
    {
      name: "onToggle",
      type: "(id: string, connected: boolean) => void",
      defaultValue: "—",
      description: "切换集成连接状态时触发。",
    },
    {
      name: "onExplore",
      type: "(id: string) => void",
      defaultValue: "—",
      description: 'action="explore" 模式下点击详情按钮时触发。',
    },
    {
      name: "onBack",
      type: "() => void",
      defaultValue: "—",
      description: "提供时渲染返回按钮，并在空搜索框按 ArrowLeft 时触发。",
    },
    {
      name: "onClose",
      type: "() => void",
      defaultValue: "—",
      description: "搜索词为空时按下 Escape 触发。",
    },
  ],
  accessibility: [
    "面板通过 aria-labelledby 关联唯一标题，加载态标记 aria-busy，错误态以 role=alert 提示。",
    "搜索框支持 ArrowDown/ArrowUp 循环移动、Enter 切换连接态、Escape 清空或关闭、Meta+/ 或 / 快速聚焦。",
    "左侧可滚动列表具备 tabIndex=0 与清晰焦点环，右侧信息区使用 aria-live=polite 播报切换内容，底栏使用原生 output 播报连接数，动效遵循 prefers-reduced-motion。",
  ],
};
