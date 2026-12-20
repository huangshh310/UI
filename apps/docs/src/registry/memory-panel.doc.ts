import type { ComponentDoc } from "./registry.types";

export const MEMORY_PANEL_DOC: ComponentDoc = {
  slug: "memory-panel",
  name: "Memory Panel",
  description:
    "按分类查看助手保存的记忆。可搜索、纠正、暂停或遗忘单条记忆，也可以关闭后续对话的记忆功能；支持自有数据 adapter 与加载 / 空 / 错误状态。",
  category: "ai",
  registryName: "memory-panel",
  usage: `import { MemoryPanel, type MemoryPanelItem } from "@/components/ui/memory-panel";

interface RawMemory {
  uid: string;
  bucket: string;
  body: string;
  muted?: boolean;
}

const toItems = (rows: RawMemory[]): MemoryPanelItem[] =>
  rows.map((row) => ({ id: row.uid, category: row.bucket, text: row.body, paused: row.muted }));

export function AssistantMemory({
  rows,
  isLoading,
  error,
  refetch,
  onSave,
}: {
  rows?: RawMemory[];
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  onSave: (items: MemoryPanelItem[]) => void;
}) {
  return (
    <MemoryPanel
      title="助手记忆"
      data={rows}
      adapter={toItems}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onDataChange={onSave}
    />
  );
}`,
  createdAt: "2026-12-18",
  specimens: [
    {
      slug: "basic",
      name: "管理已保存的记忆",
      description:
        "悬停或聚焦一条记忆可编辑、暂停或遗忘。搜索会匹配所有分类的正文。遗忘后可在 5 秒内撤销。",
      file: "memory-panel/basic.tsx",
    },
    {
      slug: "controlled",
      name: "控制下次对话使用的记忆",
      description: "列表和开关分别由外部状态控制。关闭记忆或暂停条目后，查看下方可用内容的变化。",
      file: "memory-panel/controlled.tsx",
      directory: false,
    },
    {
      slug: "categories",
      name: "固定分类与导出",
      description:
        "在空分类中添加条目，或将当前列表导出为 JSON。遗忘条目后，撤销按钮会替代导出按钮 10 秒。",
      file: "memory-panel/categories.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动记忆列表区的加载骨架、空态与带重试按钮的错误态，头部开关始终可见。",
      file: "memory-panel/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description:
        "通过 adapter 将后端原始结构转换为 MemoryPanelItem[]，并用 labels 切换英文文案。",
      file: "memory-panel/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "MemoryPanelItem[] | TSource",
      defaultValue: "—",
      description:
        "受控的记忆列表；每条记忆包含唯一的 id、正文 text 和分类 category。搭配 adapter 时可传任意源数据。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => MemoryPanelItem[]",
      defaultValue: "—",
      description: "把自有接口数据转换为 MemoryPanelItem[]。",
    },
    {
      name: "defaultData",
      type: "readonly MemoryPanelItem[]",
      defaultValue: "[]",
      description: "非受控模式下的初始记忆列表（未传 data 时生效）。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时按当前记忆是否为空推导为 empty 或 success。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "status 为 error 时展示的错误信息。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "骨架",
      description: "替换默认加载态。",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "空态卡片",
      description: "替换默认空态。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态。",
    },
    {
      name: "labels",
      type: "Partial<MemoryPanelLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部文案（开关、分类、操作按钮、空态、搜索与状态文案等）。",
    },
    {
      name: "onDataChange",
      type: "(items: MemoryPanelItem[]) => void",
      defaultValue: "—",
      description: "新增、编辑、暂停、遗忘或撤销后回传完整记忆列表；受控时据此写回 data。",
    },
    {
      name: "onAdd",
      type: "(item: MemoryPanelItem) => void",
      defaultValue: "—",
      description: "保存新记忆时返回条目。",
    },
    {
      name: "onEdit",
      type: "(id: string, text: string) => void",
      defaultValue: "—",
      description: "保存正文修改时调用。",
    },
    {
      name: "onPause",
      type: "(id: string, paused: boolean) => void",
      defaultValue: "—",
      description: "暂停或恢复时调用。暂停条目仍计入总数，发送给模型前由调用方过滤。",
    },
    {
      name: "onForget",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "条目折叠后调用。需要支持撤销时，服务端应保留可恢复的记录。",
    },
    {
      name: "onRestore",
      type: "(item: MemoryPanelItem) => void",
      defaultValue: "—",
      description: "撤销最近一次遗忘，将原条目放回原来的位置。",
    },
    {
      name: "enabled",
      type: "boolean",
      defaultValue: "—",
      description: "受控开关。关闭后仍可管理现有条目，实际读写策略由调用方处理。",
    },
    {
      name: "defaultEnabled",
      type: "boolean",
      defaultValue: "true",
      description: "非受控开关的初始状态。",
    },
    {
      name: "onEnabledChange",
      type: "(enabled: boolean) => void",
      defaultValue: "—",
      description: "切换记忆功能时调用。",
    },
    {
      name: "categories",
      type: "readonly string[]",
      defaultValue: "按出现顺序",
      description: "指定分组顺序和新建分类选项。未列出的已有分类随后显示。",
    },
    { name: "title", type: "string", defaultValue: '"记忆"', description: "面板标题和分组名称。" },
    {
      name: "maxHeight",
      type: "number",
      defaultValue: "360",
      description: "列表最大高度，单位为像素。",
    },
    {
      name: "undoFor",
      type: "number",
      defaultValue: "5000",
      description: "允许撤销的毫秒数。设为 0 时不显示撤销按钮。",
    },
    {
      name: "addedSource",
      type: "string",
      defaultValue: '"手动添加"',
      description: "新记忆的来源说明。",
    },
    {
      name: "formatDate",
      type: "(date: Date) => string",
      defaultValue: "本地月日",
      description: "覆盖新增记忆的日期格式化函数。",
    },
    {
      name: "action",
      type: "{ label: string; onClick: () => void }",
      defaultValue: "—",
      description: "底部自定义操作，撤销期间暂时隐藏。",
    },
  ],
  accessibility: [
    "左右方向键选择分类，Tab 在开关、搜索、列表和操作之间移动。触屏始终显示条目操作。",
    "Enter 保存，Shift + Enter 换行，Esc 取消编辑或退出搜索。中文输入法选词期间不会提交。",
    "底部状态栏播报计数和撤销提示；加载态标记 aria-busy，错误态以 role=alert 播报。隐藏条目退出键盘导航，减少动态效果时直接切换。",
  ],
};
