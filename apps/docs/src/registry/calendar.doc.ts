/**
 * Calendar 的文档数据。
 */
import { CalendarBasic } from "@/demos/calendar/basic";
import CalendarDropdownWeekDemo from "@/demos/calendar/dropdown-week";
import CalendarDualMonthDemo from "@/demos/calendar/dual-month";
import CalendarPresetsDemo from "@/demos/calendar/presets";
import CalendarRangeDemo from "@/demos/calendar/range";
import CalendarStudioRatesDemo from "@/demos/calendar/studio-rates";
import CalendarTimeSlotsDemo from "@/demos/calendar/time-slots";
import CalendarVariantsDemo from "@/demos/calendar/variants";
import type { ComponentDoc } from "./registry.types";

export const CALENDAR_DOC: ComponentDoc = {
  slug: "calendar",
  name: "Calendar",
  description:
    "零外部日期库依赖的月历组件，支持单日/区间选择与悬停预览、快捷预设、年月下拉直达、ISO 周号、自定义单元格渲染与完整方向键导航。",
  category: "forms",
  registryName: "calendar",
  dependencies: ["class-variance-authority", "lucide-react", "clsx", "tailwind-merge"],
  usage: `import { Calendar } from "@/components/ui/calendar";

export function Demo() {
  return (
    <Calendar
      mode="range"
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
      slug: "calendar-basic",
      name: "区间月历",
      description: "支持单日与连续区间选择、悬停区间预览、今天指示点与方向键导航。",
      file: "calendar/basic.tsx",
      Demo: CalendarBasic,
    },
    {
      slug: "presets",
      name: "快捷预设栏",
      description:
        "侧边快捷区间预设与信号紫区间月历联动，一键切换当天、未来 3 天、本周或近 14 天。",
      file: "calendar/presets.tsx",
      Demo: CalendarPresetsDemo,
      directory: false,
    },
    {
      slug: "time-slots",
      name: "日期与时段预约面板",
      description: "组合单日选择与右侧预约时段胶囊，点选即时确认工坊档期。",
      file: "calendar/time-slots.tsx",
      Demo: CalendarTimeSlotsDemo,
      directory: false,
    },
    {
      slug: "dropdown-week",
      name: "年月下拉直达与 ISO 周号",
      description: '开启 captionLayout="dropdown" 与 showWeekNumbers，方便跨年直达与按周排期。',
      file: "calendar/dropdown-week.tsx",
      Demo: CalendarDropdownWeekDemo,
      directory: false,
    },
    {
      slug: "studio-rates",
      name: "档期标价自定义单元格",
      description: "通过 renderDay 在日期下方展示单日价格与约满状态，并实时汇总晚数与总价。",
      file: "calendar/studio-rates.tsx",
      Demo: CalendarStudioRatesDemo,
      directory: false,
    },
    {
      slug: "variants",
      name: "圆形紧凑与日程打点",
      description: '结合 size="sm"、radius="full"、highlightDates 日程圆点与回到今天底部栏。',
      file: "calendar/variants.tsx",
      Demo: CalendarVariantsDemo,
      directory: false,
    },
    {
      slug: "dual-month",
      name: "双月跨月区间排期",
      description: "开启 numberOfMonths={2} 并排展示相邻月份，适合跨月排期与出行预订。",
      file: "calendar/dual-month.tsx",
      Demo: CalendarDualMonthDemo,
      directory: false,
    },
    {
      slug: "range",
      name: "工作日区间选择与周末禁用",
      description: '开启 mode="range" 与 isDateDisabled 过滤周末，清晰呈现起止区间高亮。',
      file: "calendar/range.tsx",
      Demo: CalendarRangeDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "mode / accent",
      type: '"single" | "range" / "primary" | "signal"',
      defaultValue: '"single" / "primary"',
      description: "单日或区间选择模式，以及选中与区间连带的强调色体系。",
    },
    {
      name: "captionLayout / fromYear / toYear",
      type: '"label" | "dropdown" / number / number',
      defaultValue: '"label" / 当前年-10 / 当前年+10',
      description: "切换纯文本月份标题或原生年月下拉直达选择器。",
    },
    {
      name: "showWeekNumbers / renderDay",
      type: "boolean / (day: Date, state: CalendarDayRenderState) => ReactNode",
      defaultValue: "false / -",
      description: "开启左侧 ISO 周数列表，或自定义每个日期单元格内部内容（如标价、余位）。",
    },
    {
      name: "variant / size / radius",
      type: '"default" | "elevated" | "ghost" / "sm" | "md" | "lg" / "md" | "lg" | "full"',
      defaultValue: '"default" / "md" / "md"',
      description: "卡片表面层次、日期单元格尺寸密度与圆角风格。",
    },
    {
      name: "value / defaultValue / range / defaultRange",
      type: "Date | null / { start: Date | null; end: Date | null }",
      defaultValue: "-",
      description: "单日与区间模式下的受控及非受控值。",
    },
    {
      name: "numberOfMonths / weekStartsOn",
      type: "1 | 2 / 0 | 1",
      defaultValue: "1 / 0",
      description: "同时展示的月数与每周起始日（0 周日 / 1 周一）。",
    },
    {
      name: "highlightDates / showTodayButton / footer",
      type: "Date[] / boolean / ReactNode",
      defaultValue: "- / false / -",
      description: "日程圆点标注、底部“回到今天”快捷操作及自定义页脚插槽。",
    },
    {
      name: "minDate / maxDate / isDateDisabled",
      type: "Date / (date: Date) => boolean",
      defaultValue: "-",
      description: "日期可选边界与自定义禁用逻辑。",
    },
  ],
  accessibility: [
    '每个日期按钮提供完整的本地化年月日 aria-label 与 aria-pressed 状态，今天标记 aria-current="date"。',
    "支持方向键移动日期、Home/End 跳至周首尾、PageUp/PageDown 跨月导航，焦点随跨月自动同步。",
    "年月下拉采用原生 <select> 并附带独立 aria-label，支持全键盘操作与无障碍读屏。",
  ],
};
