/**
 * Date Picker 的文档数据。
 */
import { DatePickerBasic } from "@/demos/date-picker/basic";
import DatePickerDateTimeComboDemo from "@/demos/date-picker/date-time-combo";
import DatePickerDropdownSelectorDemo from "@/demos/date-picker/dropdown-selector";
import DatePickerQuarterPresetsDemo from "@/demos/date-picker/quarter-presets";
import DatePickerRangeDemo from "@/demos/date-picker/range";
import DatePickerVariantsDemo from "@/demos/date-picker/variants";
import type { ComponentDoc } from "./registry.types";

export const DATE_PICKER_DOC: ComponentDoc = {
  slug: "date-picker",
  name: "Date Picker",
  description:
    "极简日期与日期区间选择器，内置毛玻璃浮层、左侧快捷预设、年月下拉直达、ISO 周号、视觉变体、校验提示与一键清空。",
  category: "forms",
  registryName: "date-picker",
  dependencies: [
    "@base-ui/react",
    "class-variance-authority",
    "lucide-react",
    "clsx",
    "tailwind-merge",
  ],
  usage: `import { DatePicker } from "@/components/ui/date-picker";

export function Demo() {
  return (
    <DatePicker
      label="发布日期"
      accent="signal"
      captionLayout="dropdown"
      showWeekNumbers
      showTodayButton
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
      Demo: DatePickerBasic,
    },
    {
      slug: "dropdown-selector",
      name: "年月下拉直达与 ISO 周号",
      description:
        '透传 captionLayout="dropdown"、showWeekNumbers 与 accent="signal"，支持跨年直选。',
      file: "date-picker/dropdown-selector.tsx",
      Demo: DatePickerDropdownSelectorDemo,
      directory: false,
    },
    {
      slug: "quarter-presets",
      name: "月度与季度区间预设选择器",
      description: "结合双月信号紫区间日历与月度/季度快捷预设，对标周期筛选场景。",
      file: "date-picker/quarter-presets.tsx",
      Demo: DatePickerQuarterPresetsDemo,
      directory: false,
    },
    {
      slug: "date-time-combo",
      name: "日期与时段联动预约",
      description: "将 DatePicker 与 Select 组合为轻量日期时段选择行，实时同步预约摘要。",
      file: "date-picker/date-time-combo.tsx",
      Demo: DatePickerDateTimeComboDemo,
      directory: false,
    },
    {
      slug: "variants",
      name: "视觉变体与校验反馈",
      description: "展示 filled / elevated 触发器、pill 圆角、回到今天快捷栏与 error 校验态。",
      file: "date-picker/variants.tsx",
      Demo: DatePickerVariantsDemo,
      directory: false,
    },
    {
      slug: "range",
      name: "带快捷预设的区间选择器",
      description: "组合双月区间面板、侧边快捷预设与一键清空按钮，适合迭代排期筛选。",
      file: "date-picker/range.tsx",
      Demo: DatePickerRangeDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "mode / accent",
      type: '"single" | "range" / "primary" | "signal"',
      defaultValue: '"single" / "primary"',
      description: "单日或区间选择模式，以及弹层日历选中强调色。",
    },
    {
      name: "captionLayout / fromYear / toYear / showWeekNumbers",
      type: '"label" | "dropdown" / number / number / boolean',
      defaultValue: '"label" / - / - / false',
      description: "开启弹层内年月下拉直达选择器与左侧 ISO 周号列。",
    },
    {
      name: "variant / size / radius",
      type: '"default" | "filled" | "elevated" / "sm" | "md" | "lg" / "md" | "lg" | "pill"',
      defaultValue: '"default" / "md" / "md"',
      description: "触发器表面风格、高度尺寸与圆角形态。",
    },
    {
      name: "presets",
      type: "DatePickerPreset[]",
      defaultValue: "[]",
      description: "左侧快捷日期预设按钮列表。",
    },
    {
      name: "label / hint / error / placeholder",
      type: "string",
      defaultValue: "-",
      description: "字段标签、辅助说明、错误校验提示（自动设置 aria-invalid）与占位文案。",
    },
    {
      name: "clearable / showTodayButton / calendarRadius",
      type: 'boolean / boolean / "md" | "lg" | "full"',
      defaultValue: 'true / false / "md"',
      description: "触发器一键清空按钮、浮层底部“回到今天”快捷按钮与日历单元格圆角。",
    },
  ],
  accessibility: [
    "内置弹层碰撞翻转定位、Escape 关闭与关闭后焦点自动恢复。",
    "清除按钮独立于触发按钮之外，避免嵌套交互元素违反 HTML 规范。",
    "传入 error 时自动为触发器附加 aria-invalid 并通过 aria-describedby 关联错误说明。",
  ],
};
