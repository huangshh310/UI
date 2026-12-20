import type { ComponentDoc } from "./registry.types";

export const SLIDER_DOC: ComponentDoc = {
  slug: "slider",
  name: "Slider",
  description:
    "精密单滑块与区间双滑块，支持受控/非受控、只读态、三档尺寸、三种激活色调、浮动数值气泡、刻度标记与可覆盖的无障碍名称。",
  category: "forms",
  registryName: "slider",
  usage: `import { useState } from "react";
import { Slider } from "@/components/ui/slider";

export function VolumeField() {
  const [volume, setVolume] = useState<number | [number, number]>(60);
  return (
    <Slider
      label="音量"
      tone="signal"
      value={volume}
      onValueChange={setVolume}
      showValue
      showTooltip
    />
  );
}`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "basic",
      name: "单值与区间双滑块",
      description: "支持格式化等宽读数、自定义步长与底部刻度标记。",
      file: "slider/basic.tsx",
    },
    {
      slug: "tones",
      name: "多尺寸、色调与浮动读数气泡",
      description: "展示 sm / md / lg 轨道粗细、signal 与 emerald 激活色调及拖拽实时数值气泡。",
      file: "slider/tones.tsx",
      directory: false,
    },
    {
      slug: "range",
      name: "双端点预算区间滑块",
      description: "传入区间数组与刻度标记，支持拖拽两端游标或键盘方向键精确微调。",
      file: "slider/range.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "value",
      type: "number | [number, number]",
      defaultValue: "—",
      description: "受控单值或区间。",
    },
    {
      name: "defaultValue",
      type: "number | [number, number]",
      defaultValue: "50",
      description: "非受控初始单值或区间。",
    },
    {
      name: "min",
      type: "number",
      defaultValue: "0",
      description: "最小值。",
    },
    {
      name: "max",
      type: "number",
      defaultValue: "100",
      description: "最大值。",
    },
    {
      name: "step",
      type: "number",
      defaultValue: "1",
      description: "步进。",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      defaultValue: '"md"',
      description: "轨道与滑块尺寸。",
    },
    {
      name: "tone",
      type: '"default" | "signal" | "emerald"',
      defaultValue: '"default"',
      description: "激活轨道色调。",
    },
    {
      name: "label",
      type: "string",
      defaultValue: "—",
      description: "字段标签，同时作为滑块无障碍名称的基础。",
    },
    {
      name: "showValue",
      type: "boolean",
      defaultValue: "false",
      description: "是否在顶部显示读数徽章。",
    },
    {
      name: "showTooltip",
      type: "boolean",
      defaultValue: "false",
      description: "是否在滑块上方显示浮动数值气泡。",
    },
    {
      name: "formatValue",
      type: "(val: number) => string",
      defaultValue: "String",
      description: "自定义读数格式化。",
    },
    {
      name: "marks",
      type: "SliderMark[]",
      defaultValue: "—",
      description: "底部刻度标签。",
    },
    {
      name: "name",
      type: "string",
      defaultValue: "—",
      description: "表单字段名。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用态。",
    },
    {
      name: "readOnly",
      type: "boolean",
      defaultValue: "false",
      description: "只读态：保留焦点与读数，拒绝修改。",
    },
    {
      name: "labels",
      type: "Partial<SliderLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖滑块默认无障碍名称：thumb、rangeStart、rangeEnd（均接收 label）。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根节点类名。",
    },
    {
      name: "style",
      type: "CSSProperties",
      defaultValue: "—",
      description: "根节点内联样式。",
    },
    {
      name: "onValueChange",
      type: "(value: number | [number, number]) => void",
      defaultValue: "—",
      description: "值变化回调；只读时不触发。",
    },
  ],
  accessibility: ["每个滑块端点均具名并支持方向键、PageUp/PageDown 与 Home/End 键盘微调。"],
};
