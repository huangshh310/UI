import { ContextCompactionBasic } from "@/demos/context-compaction/basic";
import type { ComponentDoc } from "./registry.types";

export const CONTEXT_COMPACTION_DOC: ComponentDoc = {
  slug: "context-compaction",
  name: "Context Compaction",
  description:
    "查看上下文窗口里每条记录占用的 token。压缩时高亮将被合并的条目，完成后可从摘要查回原始记录。",
  category: "ai",
  registryName: "context-compaction",
  dependencies: ["@base-ui/react", "lucide-react"],
  usage: `import { ContextCompaction, type ContextEntry } from "@/components/ui/context-compaction";

const entries: ContextEntry[] = [
  { id: "sys", kind: "system", label: "系统提示", tokens: 3200 },
  { id: "cart", kind: "file", label: "src/cart/cart.ts", tokens: 18400 },
  { id: "test", kind: "tool", label: "运行 48 个测试", tokens: 26300 },
];

export function Demo() {
  return <ContextCompaction title="修复购物车金额" entries={entries} limit={200000} />;
}`,
  createdAt: "2026-12-14",
  specimens: [
    {
      slug: "basic",
      name: "自动与手动压缩",
      description:
        "本地回放购物车修复过程。用量达到 160K 时自动压缩，也可点击 Compact now 提前合并。保留系统提示、工具定义和最近两条记录。悬停或点按工具与摘要行查看明细。",
      file: "context-compaction/basic.tsx",
      Demo: ContextCompactionBasic,
    },
  ],
  api: [
    {
      name: "entries",
      type: "readonly ContextEntry[]",
      defaultValue: "必填",
      description:
        "按时间排列的记录，每条含唯一 id、kind、label 和 tokens。kind 支持 system、tools、user、assistant、tool、file、summary。",
    },
    {
      name: "entries[].replaces",
      type: "readonly ContextEntry[]",
      defaultValue: "—",
      description:
        "摘要包含的原始记录。可用 before、count 指定压缩前用量与条数，缺省时从明细计算。",
    },
    {
      name: "entries[].apps",
      type: "readonly ContextEntryApp[]",
      defaultValue: "—",
      description:
        "工具列表，提供 name 和可选的 icon、path、color、tile。行内显示前三个，total 可指定总数。",
    },
    {
      name: "limit",
      type: "number",
      defaultValue: "必填",
      description: "上下文容量，单位为 token。",
    },
    {
      name: "threshold",
      type: "number",
      defaultValue: "0.8",
      description: "阈值占容量的比例。虚线标出阈值，达到后百分比变色。自动压缩由调用方触发。",
    },
    {
      name: "compacting",
      type: "readonly string[]",
      defaultValue: "—",
      description: "正在压缩的记录 ID。完成后清空并用摘要替换对应记录。",
    },
    {
      name: "onCompact",
      type: "() => void",
      defaultValue: "—",
      description: "提供后显示底部图例与手动压缩按钮。回调负责发起压缩并更新数据。",
    },
    {
      name: "compactDisabled",
      type: "boolean",
      defaultValue: "false",
      description: "没有可合并的历史记录时禁用按钮。压缩中或列表为空时自动禁用。",
    },
    { name: "title", type: "string", defaultValue: "Context", description: "任务名称。" },
    { name: "model", type: "string", defaultValue: "—", description: "标题旁的模型名称。" },
    {
      name: "rows",
      type: "number",
      defaultValue: "7",
      description: "可见行数，超出后在列表内滚动。",
    },
  ],
  accessibility: [
    "用量条通过 meter 读出占用量和容量。压缩进度与摘要的用量变化由状态区播报。",
    "Tab 进入列表，方向键逐条浏览，Home 和 End 跳转到首尾。Enter 或空格固定明细，Escape 关闭，Page Up 和 Page Down 翻阅长明细。",
    "减少动态效果时关闭扫光与入场动画，保留静态高亮。",
  ],
};
