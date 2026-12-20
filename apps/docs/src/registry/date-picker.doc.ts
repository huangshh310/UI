/**
 * Date Picker 的文档数据。
 */
import { DATE_PICKER_API } from "./date-picker.api";
import type { ComponentDoc } from "./registry.types";

export const DATE_PICKER_DOC: ComponentDoc = {
  slug: "date-picker",
  name: "Date Picker",
  description:
    "极简日期与日期区间选择器，内置毛玻璃浮层、左侧快捷预设、年月下拉直达、ISO 周号、视觉变体、校验提示与一键清空。",
  category: "forms",
  registryName: "date-picker",
  usage: `import { useState } from "react";
import { DatePicker } from "@/components/ui/date-picker";

export function Demo() {
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState<Date | null>(null);
  return (
    <DatePicker
      label="发布日期"
      value={date}
      onValueChange={setDate}
      open={open}
      onOpenChange={setOpen}
      error={date ? undefined : "请选择发布日期"}
      labels={{ clear: "清空发布日期" }}
      required
    />
  );
}`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "date-picker-basic",
      name: "带快捷预设的日期选择",
      description: "点击触发器展开毛玻璃弹性浮层，支持一键预设与清空按钮。",
      file: "date-picker/basic.tsx",
    },
    {
      slug: "dropdown-selector",
      name: "年月下拉直达与 ISO 周号",
      description:
        '透传 captionLayout="dropdown"、showWeekNumbers 与 accent="signal"，支持跨年直选。',
      file: "date-picker/dropdown-selector.tsx",
      directory: false,
    },
    {
      slug: "quarter-presets",
      name: "月度与季度区间预设选择器",
      description: "结合双月信号紫区间日历与月度/季度快捷预设，对标周期筛选场景。",
      file: "date-picker/quarter-presets.tsx",
      directory: false,
    },
    {
      slug: "date-time-combo",
      name: "日期与时段联动预约",
      description: "将 DatePicker 与 Select 组合为轻量日期时段选择行，实时同步预约摘要。",
      file: "date-picker/date-time-combo.tsx",
      directory: false,
    },
    {
      slug: "variants",
      name: "视觉变体与校验反馈",
      description: "展示 filled / elevated 触发器、pill 圆角、回到今天快捷栏与 error 校验态。",
      file: "date-picker/variants.tsx",
      directory: false,
    },
    {
      slug: "range",
      name: "带快捷预设的区间选择器",
      description: "组合双月区间面板、侧边快捷预设与一键清空按钮，适合迭代排期筛选。",
      file: "date-picker/range.tsx",
      directory: false,
    },
    {
      slug: "controlled",
      name: "受控浮层与本地化",
      description:
        "open / onOpenChange 受控开合，外部按钮打开日历；formatDate 与 labels 覆盖日期格式与文案。",
      file: "date-picker/controlled.tsx",
      directory: false,
    },
  ],
  api: DATE_PICKER_API,
  accessibility: [
    "内置弹层碰撞翻转定位、Escape 关闭与关闭后焦点自动恢复。",
    "清除按钮独立于触发按钮之外，避免嵌套交互元素违反 HTML 规范。",
    "传入 error 时自动为触发器附加 aria-invalid 并通过 aria-describedby 关联错误说明。",
    "清除按钮的无障碍名称可经 labels.clear 本地化。",
  ],
};
