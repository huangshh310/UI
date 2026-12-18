import { MemoryPanelBasic } from "@/demos/memory-panel/basic";
import { MemoryPanelCategories } from "@/demos/memory-panel/categories";
import { MemoryPanelControlled } from "@/demos/memory-panel/controlled";
import type { ComponentDoc } from "./registry.types";

export const MEMORY_PANEL_DOC: ComponentDoc = {
  slug: "memory-panel",
  name: "Memory Panel",
  description:
    "按分类查看助手保存的记忆。可搜索、纠正、暂停或遗忘单条记忆，也可以关闭后续对话的记忆功能。",
  category: "ai",
  registryName: "memory-panel",
  dependencies: ["@base-ui/react", "lucide-react", "clsx", "tailwind-merge"],
  usage: `import { MemoryPanel } from "@/components/ui/memory-panel";

export function Demo() {
  return <MemoryPanel memories={[
    { id: "brief", category: "回复偏好", text: "先给结论，再解释原因", source: "来自对话" },
    { id: "review", category: "工作", text: "周一上午安排评审", paused: true },
  ]} />;
}`,
  createdAt: "2026-12-18",
  specimens: [
    {
      slug: "basic",
      name: "管理已保存的记忆",
      description:
        "悬停或聚焦一条记忆可编辑、暂停或遗忘。搜索会匹配所有分类的正文。遗忘后可在 5 秒内撤销。",
      file: "memory-panel/basic.tsx",
      Demo: MemoryPanelBasic,
    },
    {
      slug: "controlled",
      name: "控制下次对话使用的记忆",
      description: "列表和开关分别由外部状态控制。关闭记忆或暂停条目后，查看下方可用内容的变化。",
      file: "memory-panel/controlled.tsx",
      Demo: MemoryPanelControlled,
      directory: false,
    },
    {
      slug: "categories",
      name: "固定分类与导出",
      description:
        "在空分类中添加条目，或将当前列表导出为 JSON。遗忘条目后，撤销按钮会替代导出按钮 10 秒。",
      file: "memory-panel/categories.tsx",
      Demo: MemoryPanelCategories,
      directory: false,
    },
  ],
  api: [
    {
      name: "memories",
      type: "readonly MemoryPanelItem[]",
      defaultValue: "必填",
      description:
        "每条记忆包含唯一的 id、正文 text 和分类 category。可提供已格式化的 source、date 和暂停标记 paused。",
    },
    {
      name: "onChange",
      type: "(items: MemoryPanelItem[]) => void",
      defaultValue: "无",
      description:
        "提供时由调用方保存并回传完整列表。省略时只在首次挂载读取 memories，修改 key 可重置。",
    },
    {
      name: "onAdd",
      type: "(item: MemoryPanelItem) => void",
      defaultValue: "无",
      description: "保存新记忆时返回条目，日期为当天。",
    },
    {
      name: "onEdit",
      type: "(id: string, text: string) => void",
      defaultValue: "无",
      description: "保存正文修改时调用。",
    },
    {
      name: "onPause",
      type: "(id: string, paused: boolean) => void",
      defaultValue: "无",
      description: "暂停或恢复时调用。暂停条目仍计入总数，发送给模型前由调用方过滤。",
    },
    {
      name: "onForget",
      type: "(id: string) => void",
      defaultValue: "无",
      description: "条目折叠后调用。需要支持撤销时，服务端应保留可恢复的记录。",
    },
    {
      name: "onRestore",
      type: "(item: MemoryPanelItem) => void",
      defaultValue: "无",
      description: "撤销最近一次遗忘，将原条目放回原来的位置。",
    },
    {
      name: "enabled",
      type: "boolean",
      defaultValue: "无",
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
      defaultValue: "无",
      description: "切换记忆功能时调用。",
    },
    {
      name: "categories",
      type: "readonly string[]",
      defaultValue: "按出现顺序",
      description: "指定分组顺序和新建分类选项。未列出的已有分类随后显示。",
    },
    { name: "title", type: "string", defaultValue: "记忆", description: "面板标题和分组名称。" },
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
      defaultValue: "手动添加",
      description: "新记忆的来源说明。",
    },
    {
      name: "action",
      type: "{ label: string; onClick: () => void }",
      defaultValue: "无",
      description: "底部自定义操作，撤销期间暂时隐藏。",
    },
  ],
  accessibility: [
    "左右方向键选择分类，Tab 在开关、搜索、列表和操作之间移动。触屏始终显示条目操作。",
    "Enter 保存，Shift + Enter 换行，Esc 取消编辑或退出搜索。中文输入法选词期间不会提交。",
    "底部状态栏播报计数和撤销提示。隐藏条目退出键盘导航，减少动态效果时直接切换。",
  ],
};
