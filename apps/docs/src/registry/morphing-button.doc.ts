/**
 * Morphing Button 的文档数据。
 */
import type { ComponentDoc } from "./registry.types";

export const MORPHING_BUTTON_DOC: ComponentDoc = {
  slug: "morphing-button",
  name: "Morphing Button",
  description:
    "在待操作、处理中、成功、失败四个阶段之间平滑变形的按钮。阶段由调用方经 status 控制，各阶段文字经 labels 提供，组件不内置业务动作文案。",
  category: "buttons",
  registryName: "morphing-button",
  usage: `import { useState } from "react";
import { MorphingButton, type MorphingButtonStatus } from "@/components/ui/morphing-button";

export function SaveButton({ save }: { save: () => Promise<void> }) {
  const [status, setStatus] = useState<MorphingButtonStatus>("idle");

  const handleClick = async () => {
    setStatus("loading");
    try {
      await save();
      setStatus("success");
    } catch {
      setStatus("error");
    }
  };

  return (
    <MorphingButton
      status={status}
      labels={{ idle: "保存更改", loading: "保存中…", success: "已保存", error: "保存失败" }}
      variant="signal"
      successTone="emerald"
      onClick={handleClick}
    />
  );
}`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "morphing-button-basic",
      name: "阶段变形",
      description: "点击后依次经过处理中与成功，宽度平滑过渡。",
      file: "morphing-button/basic.tsx",
    },
    {
      slug: "error",
      name: "加载失败态与重试流程",
      description: "演示 idle → loading → error 形态转换及一键重置闭环。",
      file: "morphing-button/error.tsx",
      directory: false,
    },
    {
      slug: "variants",
      name: "多变体、成功色调与前置图标",
      description: "结合 signal / outline 变体、emerald 成功态与 idleIcon 构建 C 端提交体验。",
      file: "morphing-button/variants.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "status",
      type: `"idle" | "loading" | "success" | "error"`,
      defaultValue: "-",
      description: "当前阶段，由调用方控制。",
    },
    {
      name: "labels",
      type: "Partial<MorphingButtonLabels>",
      defaultValue: "DEFAULT_MORPHING_BUTTON_LABELS",
      description: "各阶段的文字（idle、loading、success、error），未提供的阶段沿用中性默认文案。",
    },
    {
      name: "variant",
      type: '"primary" | "signal" | "outline"',
      defaultValue: '"primary"',
      description: "待操作与处理中阶段的视觉变体。",
    },
    {
      name: "successTone",
      type: '"signal" | "emerald"',
      defaultValue: '"signal"',
      description: "成功阶段的色调，emerald 提供经典绿色勾选反馈。",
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
      name: "idleIcon",
      type: "ReactNode",
      defaultValue: "-",
      description: "待操作阶段显示在文字前的图标。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "原生禁用，透传到 button。",
    },
    {
      name: "onClick",
      type: "(event: MouseEvent<HTMLButtonElement>) => void",
      defaultValue: "-",
      description: "点击回调；处理中阶段不触发。",
    },
  ],
  accessibility: [
    "可访问名称始终是当前阶段的文字，阶段变化会被播报。",
    "处理中声明 aria-busy 与 aria-disabled，并且不响应点击。",
    "用户要求减少动态效果时只做淡入淡出。",
  ],
};
