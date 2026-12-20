import type { ComponentDoc } from "./registry.types";

export const TIME_PICKER_DOC: ComponentDoc = {
  slug: "time-picker",
  name: "TimePicker",
  description:
    "时间选择器：可键盘输入的触发器搭配 scroll-snap 滚动列浮层，支持分钟步长吸附、12/24 小时制、min/max 与自定义禁用时段，值以 24h 字符串存储。",
  category: "forms",
  registryName: "time-picker",
  usage: `import { TimePicker } from "@/components/ui/time-picker";
import { useState } from "react";

export function Demo() {
  const [time, setTime] = useState<string | null>("09:30");
  return (
    <TimePicker
      label="开始时间"
      step={15}
      min="09:00"
      max="18:00"
      showNow
      clearable
      value={time}
      onValueChange={setTime}
      labels={{ now: "Now", done: "Done", outOfRange: "Outside business hours" }}
    />
  );
}`,
  createdAt: "2026-12-09",
  specimens: [
    {
      slug: "basic",
      name: "滚动列浮层",
      description:
        "点击触发器展开时/分滚动列，点击选项组合提交，「现在」一键设为吸附后的当前时间。",
      file: "time-picker/basic.tsx",
    },
    {
      slug: "typable",
      name: "可输入与步长吸附",
      description:
        "键入「938」「下午2:30」等自由格式，Enter/失焦解析并吸附到 15 分钟档位，非法输入回退提示。",
      file: "time-picker/typable.tsx",
    },
    {
      slug: "constraints",
      name: "营业时段约束",
      description:
        "min/max 限定营业时间，午休时段通过 isTimeUnavailable 禁用，滚动列灰化与输入拦截双重生效。",
      file: "time-picker/constraints.tsx",
    },
    {
      slug: "form",
      name: "表单提交与校验",
      description:
        "name 渲染隐藏 input 参与 FormData 提交，required 缺失时展示校验错误，12 小时制展示但存储恒为 24h。",
      file: "time-picker/form.tsx",
    },
  ],
  api: [
    {
      name: "value",
      type: "string | null",
      defaultValue: "—",
      description: '受控值，格式 "HH:mm" 或 "HH:mm:ss"（24h 存储）',
    },
    {
      name: "defaultValue",
      type: "string | null",
      defaultValue: "null",
      description: "非受控初始值",
    },
    {
      name: "onValueChange",
      type: "(value: string | null) => void",
      defaultValue: "—",
      description: "值提交（列选择、输入解析、现在、清空）时回调",
    },
    {
      name: "open",
      type: "boolean",
      defaultValue: "—",
      description: "受控浮层打开状态",
    },
    {
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "false",
      description: "非受控初始浮层打开状态",
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      defaultValue: "—",
      description: "浮层打开或关闭时回调",
    },
    {
      name: "granularity",
      type: '"minute" | "second"',
      defaultValue: '"minute"',
      description: "精度为秒时浮层增加秒列、序列化保留秒",
    },
    {
      name: "hourCycle",
      type: "12 | 24",
      defaultValue: "24",
      description: "显示制式；12 制展示上午/下午列，存储恒为 24h",
    },
    {
      name: "step",
      type: "number",
      defaultValue: "5",
      description: "分钟步长：滚动列分档与输入吸附均按此对齐",
    },
    {
      name: "min",
      type: "string",
      defaultValue: "—",
      description: "最早可选时间；滚动列灰化越界项，输入越界拦截提示",
    },
    {
      name: "max",
      type: "string",
      defaultValue: "—",
      description: "最晚可选时间",
    },
    {
      name: "isTimeUnavailable",
      type: "(time: string) => boolean",
      defaultValue: "—",
      description: "自定义不可用时段谓词",
    },
    {
      name: "clearable",
      type: "boolean",
      defaultValue: "true",
      description: "有值时显示清空按钮",
    },
    {
      name: "showNow",
      type: "boolean",
      defaultValue: "false",
      description: "浮层底栏显示「现在」与「完成」",
    },
    {
      name: "locale",
      type: "string",
      defaultValue: "运行环境语言",
      description: "展示格式的语言标签",
    },
    {
      name: "formatValue",
      type: "(value: string) => string",
      defaultValue: "—",
      description: "覆盖输入框中时间值的展示格式",
    },
    {
      name: "labels",
      type: "Partial<TimePickerLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖占位、现在、完成、清空、错误提示、列名与上午/下午文案",
    },
    {
      name: "label",
      type: "string",
      defaultValue: "—",
      description: "字段标签",
    },
    {
      name: "hint",
      type: "string",
      defaultValue: "—",
      description: "辅助说明",
    },
    {
      name: "error",
      type: "string",
      defaultValue: "—",
      description: "校验错误提示，切换无效态与 aria-invalid",
    },
    {
      name: "placeholder",
      type: "string",
      defaultValue: "labels.placeholder",
      description: "占位文字",
    },
    {
      name: "variant",
      type: '"default" | "filled" | "elevated"',
      defaultValue: '"default"',
      description: "触发器视觉风格",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      defaultValue: '"md"',
      description: "触发器高度与字号",
    },
    {
      name: "radius",
      type: '"md" | "lg" | "pill"',
      defaultValue: '"md"',
      description: "触发器圆角",
    },
    {
      name: "align",
      type: '"start" | "center" | "end"',
      defaultValue: '"start"',
      description: "浮层水平对齐",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用",
    },
    {
      name: "readOnly",
      type: "boolean",
      defaultValue: "false",
      description: "只读：展示值但不可打开浮层",
    },
    {
      name: "required",
      type: "boolean",
      defaultValue: "false",
      description: "表单必填",
    },
    {
      name: "name",
      type: "string",
      defaultValue: "—",
      description: "提供后渲染隐藏 input，序列化值参与表单提交",
    },
  ],
  accessibility: [
    "触发器为 role=combobox 输入框并同步 aria-expanded / aria-invalid，错误提示通过 role=alert 即时播报。",
    "滚动列使用 listbox/option 语义，支持 ArrowUp/Down 步进、PageUp/Down 大跳与数字 typeahead，禁用项带 aria-disabled。",
    "键盘输入路径完整：数字自动成段、Enter 提交、Escape 还原，非法输入回退而非静默失败。",
    "浮层开合动效与滚动吸附均遵循 prefers-reduced-motion 降级。",
  ],
};
