/**
 * PressButton 的文档数据。
 */
import type { ComponentDoc } from "./registry.types";

export const PRESS_BUTTON_DOC: ComponentDoc = {
  slug: "press-button",
  name: "Press Button",
  description: "按下时轻微压缩、松开后带一点回弹的按钮，给出实体按键的触感。",
  category: "buttons",
  registryName: "press-button",
  usage: `import { PressButton } from "@/components/ui/press-button";

export function PublishButton({ pending, onPublish }: { pending: boolean; onPublish: () => void }) {
  return (
    <PressButton pressStrength={0.05} loading={pending} onClick={onPublish}>
      发布
    </PressButton>
  );
}`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "press-button-basic",
      name: "按压回弹",
      description: "按住时缩小，松开后略微冲过原始大小再回落。",
      file: "press-button/basic.tsx",
    },
    {
      slug: "variants",
      name: "多语义变体与按压深度",
      description: "对比 signal、secondary 与 destructive 搭配不同 pressStrength 的触感反馈。",
      file: "press-button/variants.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "pressStrength",
      type: "number",
      defaultValue: "0.04",
      description: "按下时缩小的比例，限制在 0.01 到 0.06 之间。",
    },
    {
      name: "fullWidth",
      type: "boolean",
      defaultValue: "false",
      description: "撑满父容器的宽度。",
    },
    {
      name: "elevation",
      type: '"raised" | "flat"',
      defaultValue: '"raised"',
      description: "按键立体层级，raised 在静置与按下时提供键帽般微浮压感。",
    },
    {
      name: "variant",
      type: "ButtonVariant",
      defaultValue: '"primary"',
      description: "视觉变体，沿用 Button。",
    },
    {
      name: "size",
      type: "ButtonSize",
      defaultValue: '"md"',
      description: "尺寸，沿用 Button；icon 尺寸需提供 aria-label。",
    },
    {
      name: "radius",
      type: '"default" | "pill"',
      defaultValue: '"default"',
      description: "圆角风格，沿用 Button。",
    },
    {
      name: "loading",
      type: "boolean",
      defaultValue: "false",
      description: "加载中：显示旋转指示器并忽略点击与键盘激活。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用按钮。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "合并到按钮根节点的类名。",
    },
    {
      name: "style",
      type: "CSSProperties",
      defaultValue: "—",
      description: "透传到按钮根节点的内联样式，会与 --press-scale 合并。",
    },
    {
      name: "onClick",
      type: "(event: MouseEvent<HTMLButtonElement>) => void",
      defaultValue: "—",
      description: "点击回调；loading 或 disabled 时不触发。",
    },
  ],
  accessibility: [
    "沿用 Button 的全部键盘与焦点行为；loading 时仍可聚焦但忽略激活。",
    "用户要求减少动态效果时不做缩放。",
  ],
};
