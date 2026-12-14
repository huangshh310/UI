import ContextMapBasicDemo from "@/demos/context-map/basic";
import type { ComponentDoc } from "./registry.types";

export const CONTEXT_MAP_DOC: ComponentDoc = {
  slug: "context-map",
  name: "Context Map",
  description:
    "用矩形面积表示上下文用量。悬停或点按色块查看文件、工具与对话明细，切换压缩前后视图，比较哪些内容被保留、汇总或移除。",
  category: "ai",
  registryName: "context-map",
  dependencies: ["@base-ui/react", "lucide-react"],
  createdAt: "2026-12-12",
  usage: `import { ContextMap } from "@/components/ui/context-map";

export function Example() {
  return (
    <ContextMap
      limit={200_000}
      model="Opus 5.5"
      blocks={[
        { id: "system", label: "系统提示", kind: "system", tokens: 12800 },
        { id: "files", label: "检索文档", kind: "file", tokens: 24600 },
      ]}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "智能体上下文与压缩对照",
      description:
        "切换智能体查看不同大小的窗口。示例会逐轮加入对话和工具结果，也可以手动添加或立即压缩。压缩后可切换视图，查看释放的空间。",
      file: "context-map/basic.tsx",
      Demo: ContextMapBasicDemo,
    },
  ],
  api: [
    {
      name: "blocks",
      type: "ContextMapBlock[]",
      defaultValue: "必填",
      description:
        "按输入顺序排列的内容块；icon 为图标，detail 和 items 提供明细，children 按用量划分子块，compacting 标记压缩中的内容",
    },
    {
      name: "limit",
      type: "number",
      defaultValue: "必填",
      description: "窗口上限 token",
    },
    { name: "model", type: "string", defaultValue: "—", description: "模型标识" },
    { name: "modelIcon", type: "ReactNode", defaultValue: "—", description: "模型图标" },
    {
      name: "agentSelector",
      type: "ReactNode",
      defaultValue: "—",
      description: "替代模型与窗口标签的智能体选择控件",
    },
    {
      name: "compaction",
      type: "ContextMapCompaction | null",
      defaultValue: "—",
      description:
        "压缩前后的内容块、节省量 saved 与汇总内容的标识列表 summarized；传入 null 时显示尚未压缩的提示",
    },
    {
      name: "view",
      type: '"before" | "after"',
      defaultValue: "—",
      description: "受控对照视图",
    },
    {
      name: "defaultView",
      type: '"before" | "after"',
      defaultValue: '"after"',
      description: "非受控初始视图",
    },
    {
      name: "onViewChange",
      type: "(view: ContextMapView) => void",
      defaultValue: "—",
      description: "对照视图切换时触发",
    },
    {
      name: "onSelect",
      type: "(blockId: string) => void",
      defaultValue: "—",
      description: "选中内容块时触发",
    },
    { name: "title", type: "string", defaultValue: '"上下文"', description: "面板标题" },
  ],
  accessibility: [
    "占用率使用 role=progressbar 与 aria-valuenow/valuemax，读屏可获取具体 token 数。",
    "每个内容块是原生按钮，aria-pressed 表达选中状态，可访问名称包含类型、token 与百分比。",
    "窄小色块和空闲区域均可用键盘打开详情，按 Esc 关闭。",
    "压缩对照切换使用 aria-pressed 的双按钮组；窄容器下色块仍按面积比例排布。",
    "用量数字滚动与 tile 滑动过渡在 prefers-reduced-motion 下停用或跳变；压缩中的闪烁脉冲同样遵守减少动态偏好。",
  ],
};
