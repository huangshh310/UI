/**
 * Magnetic Button 的文档数据。
 */
import type { ComponentDoc } from "./registry.types";

export const MAGNETIC_BUTTON_DOC: ComponentDoc = {
  slug: "magnetic-button",
  name: "Magnetic Button",
  description: "指针靠近时被弹簧拉向指针，离开时弹回原位的按钮。",
  category: "buttons",
  registryName: "magnetic-button",
  usage: `import { MagneticButton } from "@/components/ui/magnetic-button";

export function Demo() {
  return (
    <MagneticButton variant="signal" strength={0.4}>
      启动控制台
    </MagneticButton>
  );
}`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "magnetic-button-basic",
      name: "磁吸",
      description: "把指针移到按钮上，它会跟随指针轻微移动。",
      file: "magnetic-button/basic.tsx",
    },
    {
      slug: "variants",
      name: "信号色与描边磁吸按钮",
      description: "支持多种视觉变体、尺寸、圆角与吸附强度，松开后自然弹性回位。",
      file: "magnetic-button/variants.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "variant",
      type: '"primary" | "signal" | "secondary" | "outline" | "ghost"',
      defaultValue: '"primary"',
      description: "视觉变体。",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      defaultValue: '"md"',
      description: "按钮尺寸。",
    },
    {
      name: "radius",
      type: '"pill" | "default"',
      defaultValue: '"pill"',
      description: "圆角风格：胶囊圆角或标准大圆角。",
    },
    {
      name: "strength",
      type: "number",
      defaultValue: "0.35",
      description: "被吸过去的程度，0 到 1。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用按钮并停止磁吸位移。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "合并到内部原生 button 的类名；其余原生 button 属性同样透传。",
    },
    {
      name: "onClick",
      type: "(event: MouseEvent<HTMLButtonElement>) => void",
      defaultValue: "—",
      description: "点击按钮时触发，业务动作由使用者实现。",
    },
  ],
  accessibility: [
    "位移加在外层包裹元素上，按钮本身的键盘与焦点行为不受影响。",
    "用户要求减少动态效果时不移动。",
  ],
};
