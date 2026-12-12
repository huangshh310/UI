/**
 * ContextRing 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { ContextRingBasic } from "@/demos/context-ring/basic";
import { ContextRingInteractive } from "@/demos/context-ring/interactive";
import type { ComponentDoc } from "./registry.types";

export const CONTEXT_RING_DOC: ComponentDoc = {
  slug: "context-ring",
  name: "ContextRing",
  description:
    "上下文窗口用量的微型环形表盘：弧线按水位着色（主色/琥珀警示/红色危险），可选配速刻度一眼看出消耗超前还是落后，悬停或点击弹出明细与压缩操作。无数据时渲染空环而非猜测值。",
  category: "ai",
  registryName: "context-ring",
  dependencies: ["class-variance-authority", "clsx", "tailwind-merge", "@base-ui/react"],
  usage: `import { ContextRing } from "@/components/ui/context-ring";

export function Demo() {
  return <ContextRing value={62000} max={200000} paceAt={0.45} />;
}`,
  createdAt: "2026-12-12",
  specimens: [
    {
      slug: "context-ring-basic",
      name: "用量水位",
      description: "同一个窗口从 31% 填到 95% 的三档着色，以及无数据时的空环。",
      file: "context-ring/basic.tsx",
      Demo: ContextRingBasic,
    },
    {
      slug: "context-ring-interactive",
      name: "交互调参",
      description: "拖动滑块调整用量与配速刻度，观察弧线过渡、水位着色与超前/落后提示。",
      file: "context-ring/interactive.tsx",
      Demo: ContextRingInteractive,
    },
  ],
  api: [
    {
      name: "value",
      type: "number | null",
      defaultValue: "—",
      description: "已用量（token 数）；null 表示尚无数据，渲染空环而非猜测值。",
    },
    {
      name: "max",
      type: "number",
      defaultValue: "200000",
      description: "上下文窗口总量（token 数）。",
    },
    {
      name: "paceAt",
      type: "number",
      defaultValue: "—",
      description: "配速刻度（0–1）：按时间均匀消耗此刻应该的用量比例，环上画刻度标记。",
    },
    {
      name: "onCompact",
      type: "() => void",
      defaultValue: "—",
      description: "压缩操作：存在时浮层出现「立即压缩」按钮，点击回调并关闭浮层。",
    },
    {
      name: "details",
      type: "ReactNode",
      defaultValue: "—",
      description: "浮层中追加的自定义明细：缓存详情、自动压缩目标、费用等。",
    },
    {
      name: "size",
      type: "number",
      defaultValue: "16",
      description: "SVG 尺寸（px），viewBox 固定 16×16 整体缩放。",
    },
    {
      name: "label",
      type: "string",
      defaultValue: "上下文用量 {pct}%（{used} / {max}）",
      description: "覆盖触发器的可访问名称。",
    },
  ],
  accessibility: [
    "触发器是语义按钮，aria-label 同时包含百分比与已用/总量（如「上下文用量 31%（62.0K / 200.0K）」），不只靠弧线颜色传达水位。",
    "悬停与键盘聚焦都会打开明细浮层，Escape 或外部交互关闭；浮层中的压缩操作是普通按钮，键盘可达。",
    "用量语义同时由着色与百分比文字传达；warning/destructive 阈值（>75% / >90%）与 Meter 的 tone 语义一致。",
    "弧线过渡遵循 prefers-reduced-motion 直接切换；无数据时渲染空环与「上下文用量未知」文案，不猜测数字。",
  ],
};
