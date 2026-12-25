import type { ComponentDoc } from "./registry.types";

export const DATE_RANGE_PICKER_DOC: ComponentDoc = {
  slug: "date-range-picker",
  name: "Date Range Picker",
  description:
    "双月日期范围选择器，内置 9 项快捷预设、两次点击选区与悬停预览、上一周期 / 去年同期对比底带、方向键与翻月键盘漫游，草稿态与提交态分离并支持 Clean / Classic 双表面风格。",
  category: "forms",
  registryName: "date-range-picker",
  usage: `import { useState } from "react";
import { DateRangePicker, type DateRange, type DateRangeCompareMode } from "@/components/ui/date-range-picker";

export function AnalyticsDateFilter() {
  const [range, setRange] = useState<DateRange>({
    start: new Date(2026, 10, 26),
    end: new Date(2026, 11, 25),
  });
  const [compareMode, setCompareMode] = useState<DateRangeCompareMode>("previous");

  return (
    <DateRangePicker
      value={range}
      compareMode={compareMode}
      onChange={(nextRange, _compareRange, nextMode) => {
        setRange(nextRange);
        setCompareMode(nextMode);
      }}
    />
  );
}`,
  createdAt: "2026-12-25",
  specimens: [
    {
      slug: "basic",
      name: "Clean · 双月默认展开与最近 30 天",
      description:
        'surface="clean" 风格：默认展开双月视图，展示 9 项快捷预设、连续范围底带、今日圆点标记与周期对比开关。',
      file: "date-range-picker/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic · 托盘浮层与上一周期对比",
      description:
        'surface="classic" 风格：外层托盘与胶囊控件，默认开启上一周期对比并高亮柔和蓝色对比区间。',
      file: "date-range-picker/classic.tsx",
      directory: false,
    },
    {
      slug: "controlled",
      name: "受控 · 自定义冲刺预设与周日起始",
      description:
        "value / onChange 受控，切换周日为每周首日（weekStartsOn={0}），关闭对比栏并注入自定义冲刺与季度预设。",
      file: "date-range-picker/controlled.tsx",
      directory: false,
    },
  ],
  api: [
    { name: "value", type: "DateRange", defaultValue: "—", description: "受控的已提交日期范围。" },
    {
      name: "defaultValue",
      type: "DateRange",
      defaultValue: "最近 30 天",
      description: "非受控模式下的初始日期范围。",
    },
    {
      name: "onChange",
      type: "(range: DateRange, compareRange: DateRange | null, compareMode: DateRangeCompareMode) => void",
      defaultValue: "—",
      description: "点击「应用」提交草稿时触发，回传目标范围、对比范围与对比模式。",
    },
    {
      name: "presets",
      type: "readonly DateRangePreset[]",
      defaultValue: "9 项中文预设",
      description: "左侧预设列表配置。",
    },
    {
      name: "compare",
      type: "boolean",
      defaultValue: "true",
      description: "是否显示底部对比周期控制区。",
    },
    {
      name: "compareMode",
      type: '"off" | "previous" | "year"',
      defaultValue: "—",
      description: "受控的对比模式。",
    },
    {
      name: "defaultCompare",
      type: '"off" | "previous" | "year"',
      defaultValue: '"off"',
      description: "非受控模式下的初始对比模式。",
    },
    {
      name: "onCompareModeChange",
      type: "(mode: DateRangeCompareMode) => void",
      defaultValue: "—",
      description: "提交后对比模式发生变化时触发。",
    },
    {
      name: "weekStartsOn",
      type: "0 | 1",
      defaultValue: "1",
      description: "每周起始日：1 为周一，0 为周日。",
    },
    { name: "min", type: "Date", defaultValue: "—", description: "允许选择的最早日期（含）。" },
    {
      name: "max",
      type: "Date",
      defaultValue: "today",
      description: "允许选择的最晚日期（含），默认取 today。",
    },
    { name: "open", type: "boolean", defaultValue: "—", description: "受控的弹窗展开状态。" },
    {
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "false",
      description: "非受控模式下的初始展开状态。",
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      defaultValue: "—",
      description: "弹窗展开或收起时触发。",
    },
    {
      name: "today",
      type: "Date",
      defaultValue: "new Date()",
      description: "基准「今天」日期，用于计算预设、今日圆点与默认上限。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用触发器并阻止打开弹层。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉表面风格。",
    },
    {
      name: "labels",
      type: "Partial<DateRangePickerLabels>",
      defaultValue: "中文默认文案",
      description: "自定义弹窗名称、按钮文案、对比标签与天数格式化函数。",
    },
  ],
  accessibility: [
    "触发按钮声明 aria-haspopup='dialog'、aria-expanded 与 aria-controls；弹窗使用原生 <dialog open>、语义 <table> 日历网格、<ul> 预设列表、<fieldset> 对比分段与 <output> 草稿摘要。",
    "日期单元格支持方向键（±1 天 / ±7 天）、PageUp / PageDown 跨月翻页与 Home / End 跳至本周首尾，受 min / max 约束并遵循游走焦点（roving tabIndex）。",
    "按 Escape 键可丢弃草稿关闭弹窗并将焦点归还至触发按钮；月份切换与对比行展开动效均遵循 prefers-reduced-motion。",
  ],
};
