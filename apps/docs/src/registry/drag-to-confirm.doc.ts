/**
 * Drag to Confirm 的文档数据。
 */
import type { ComponentDoc } from "./registry.types";

export const DRAG_TO_CONFIRM_DOC: ComponentDoc = {
  slug: "drag-to-confirm",
  name: "Drag to Confirm",
  description: "必须把滑块拖到尽头才会确认的滑轨，支持受控状态、加载与禁用态，用于关键操作防误触。",
  category: "buttons",
  registryName: "drag-to-confirm",
  usage: `import { DragToConfirm } from "@/components/ui/drag-to-confirm";
import { useState } from "react";

export function DeleteAction({ onDelete }: { onDelete: () => Promise<void> }) {
  const [loading, setLoading] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const handleConfirm = async () => {
    setLoading(true);
    try {
      await onDelete();
      setConfirmed(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DragToConfirm
      tone="destructive"
      confirmed={confirmed}
      loading={loading}
      labels={{ slide: "滑动以删除项目", loading: "正在删除…", confirmed: "已删除" }}
      onConfirmedChange={setConfirmed}
      onConfirm={handleConfirm}
    />
  );
}`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "drag-to-confirm-basic",
      name: "拖动确认",
      description: "拖过九成后松手即确认，否则弹回起点。",
      file: "drag-to-confirm/basic.tsx",
    },
    {
      slug: "release",
      name: "受控状态与加载态回滚确认",
      description: "演示受控 confirmed 与 loading 锁定、高危色调拖拽确认与纯键盘 Enter 等效操作。",
      file: "drag-to-confirm/release.tsx",
      directory: false,
    },
    {
      slug: "variants",
      name: "语义色调、毛玻璃材质与尺寸",
      description: "对比 emerald 支付场景与 destructive 高危注销场景的材质与尺寸组合。",
      file: "drag-to-confirm/variants.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "labels",
      type: "Partial<DragToConfirmLabels>",
      defaultValue: "中文默认文案",
      description:
        "覆盖内部文案：slide（滑动提示）、confirmed（确认后文字）、loading（加载中文案）、handleAriaLabel（滑块读屏模板）。",
    },
    {
      name: "label",
      type: "string",
      defaultValue: "—",
      description: "轨道提示文字的快捷写法，等价于 labels.slide。",
    },
    {
      name: "confirmedLabel",
      type: "string",
      defaultValue: "—",
      description: "确认后文字的快捷写法，等价于 labels.confirmed。",
    },
    {
      name: "confirmed",
      type: "boolean",
      defaultValue: "—",
      description: "受控的确认状态。",
    },
    {
      name: "defaultConfirmed",
      type: "boolean",
      defaultValue: "false",
      description: "非受控时的初始确认状态。",
    },
    {
      name: "tone",
      type: '"signal" | "destructive" | "emerald"',
      defaultValue: '"signal"',
      description: "语义色调，决定拖尾填充与确认后滑块的高亮色。",
    },
    {
      name: "variant",
      type: '"subtle" | "glass"',
      defaultValue: '"subtle"',
      description: "滑轨材质：内凹柔和轨道或毛玻璃浮层轨道。",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      defaultValue: '"md"',
      description: "滑轨与滑块尺寸。",
    },
    {
      name: "icon",
      type: "ReactNode",
      defaultValue: "ArrowRight",
      description: "自定义滑块未确认时的图标。",
    },
    {
      name: "autoResetDelay",
      type: "number",
      defaultValue: "2500",
      description: "非受控确认后多久自动复位（毫秒），0 表示不复位。",
    },
    {
      name: "haptics",
      type: "boolean",
      defaultValue: "true",
      description: "跨过确认阈值与确认时触发设备震动反馈（支持 Vibration API 的设备生效）。",
    },
    {
      name: "loading",
      type: "boolean",
      defaultValue: "false",
      description: "加载状态：锁定滑块、展示旋转指示器并标记 aria-busy。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用状态：阻止拖拽与键盘确认。",
    },
    {
      name: "onConfirm",
      type: "() => void",
      defaultValue: "—",
      description: "滑块到达终点或键盘确认时调用。",
    },
    {
      name: "onConfirmedChange",
      type: "(confirmed: boolean) => void",
      defaultValue: "—",
      description: "确认状态变化时调用：确认时为 true，复位时为 false。",
    },
    {
      name: "onReset",
      type: "() => void",
      defaultValue: "—",
      description: "自动复位时调用。",
    },
  ],
  accessibility: [
    "键盘用户聚焦滑块后按 Enter 或空格即可确认，不必拖动。",
    "确认与加载结果通过 aria-live 播报区告知屏幕阅读器，加载态同步标记 aria-busy。",
    "用户要求减少动态效果时滑块直接到位且加载指示器停止旋转。",
  ],
};
