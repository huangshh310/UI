/**
 * Calendar 的文档数据。
 */
import type { ComponentDoc } from "./registry.types";

export const CALENDAR_DOC: ComponentDoc = {
  slug: "calendar",
  name: "Calendar",
  description:
    "零外部日期库依赖的月历组件，支持单日/区间选择与悬停预览、快捷预设、年月下拉直达、ISO 周号、自定义单元格渲染与完整方向键导航。",
  category: "forms",
  registryName: "calendar",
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
    },
    {
      slug: "presets",
      name: "快捷预设栏",
      description:
        "侧边快捷区间预设与信号紫区间月历联动，一键切换当天、未来 3 天、本周或近 14 天。",
      file: "calendar/presets.tsx",
      directory: false,
    },
    {
      slug: "time-slots",
      name: "日期与时段预约面板",
      description: "组合单日选择与右侧预约时段胶囊，点选即时确认工坊档期。",
      file: "calendar/time-slots.tsx",
      directory: false,
    },
    {
      slug: "dropdown-week",
      name: "年月下拉直达与 ISO 周号",
      description: '开启 captionLayout="dropdown" 与 showWeekNumbers，方便跨年直达与按周排期。',
      file: "calendar/dropdown-week.tsx",
      directory: false,
    },
    {
      slug: "studio-rates",
      name: "档期标价自定义单元格",
      description: "通过 renderDay 在日期下方展示单日价格与约满状态，并实时汇总晚数与总价。",
      file: "calendar/studio-rates.tsx",
      directory: false,
    },
    {
      slug: "variants",
      name: "圆形紧凑与日程打点",
      description: '结合 size="sm"、radius="full"、highlightDates 日程圆点与回到今天底部栏。',
      file: "calendar/variants.tsx",
      directory: false,
    },
    {
      slug: "dual-month",
      name: "双月跨月区间排期",
      description: "开启 numberOfMonths={2} 并排展示相邻月份，适合跨月排期与出行预订。",
      file: "calendar/dual-month.tsx",
      directory: false,
    },
    {
      slug: "range",
      name: "工作日区间选择与周末禁用",
      description: '开启 mode="range" 与 isDateDisabled 过滤周末，清晰呈现起止区间高亮。',
      file: "calendar/range.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "mode",
      type: '"single" | "range"',
      defaultValue: '"single"',
      description: "单日或区间选择模式。",
    },
    {
      name: "value",
      type: "Date | null",
      defaultValue: "—",
      description: "受控的单日值。",
    },
    {
      name: "defaultValue",
      type: "Date | null",
      defaultValue: "null",
      description: "非受控的初始单日值。",
    },
    {
      name: "range",
      type: "DateRange",
      defaultValue: "—",
      description: "受控的区间值 { start, end }。",
    },
    {
      name: "defaultRange",
      type: "DateRange",
      defaultValue: "{ start: null, end: null }",
      description: "非受控的初始区间值。",
    },
    {
      name: "month",
      type: "Date",
      defaultValue: "—",
      description: "受控的当前展示月份。",
    },
    {
      name: "defaultMonth",
      type: "Date",
      defaultValue: "选中值所在月或本月",
      description: "非受控的初始展示月份。",
    },
    {
      name: "numberOfMonths",
      type: "1 | 2",
      defaultValue: "1",
      description: "同时展示的月数。",
    },
    {
      name: "weekStartsOn",
      type: "0 | 1",
      defaultValue: "0",
      description: "每周起始日：0 为周日，1 为周一。",
    },
    {
      name: "locale",
      type: "string",
      defaultValue: '"zh-CN"',
      description: "月份标题、星期与日期读屏文案使用的 Intl 语言标签。",
    },
    {
      name: "minDate",
      type: "Date",
      defaultValue: "—",
      description: "允许选择的最小日期（含当天）。",
    },
    {
      name: "maxDate",
      type: "Date",
      defaultValue: "—",
      description: "允许选择的最大日期（含当天）。",
    },
    {
      name: "isDateDisabled",
      type: "(date: Date) => boolean",
      defaultValue: "—",
      description: "自定义禁用日期判断。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "整体禁用：日期、翻月、年月下拉与快捷栏均不可操作。",
    },
    {
      name: "readOnly",
      type: "boolean",
      defaultValue: "false",
      description: "只读：可翻月浏览，点击日期不改变选中值。",
    },
    {
      name: "showOutsideDays",
      type: "boolean",
      defaultValue: "true",
      description: "是否显示前后月份补位日期。",
    },
    {
      name: "captionLayout",
      type: '"label" | "dropdown"',
      defaultValue: '"label"',
      description: "纯文本月份标题或原生年月下拉直达。",
    },
    {
      name: "fromYear",
      type: "number",
      defaultValue: "当前年 - 10",
      description: "下拉模式的起始年份。",
    },
    {
      name: "toYear",
      type: "number",
      defaultValue: "当前年 + 10",
      description: "下拉模式的结束年份。",
    },
    {
      name: "showWeekNumbers",
      type: "boolean",
      defaultValue: "false",
      description: "左侧展示 ISO 周号列。",
    },
    {
      name: "renderDay",
      type: "(day: Date, state: CalendarDayRenderState) => ReactNode",
      defaultValue: "—",
      description: "自定义日期单元格内部内容（如标价、余位）。",
    },
    {
      name: "highlightDates",
      type: "Date[]",
      defaultValue: "—",
      description: "需要打点标注的日程日期。",
    },
    {
      name: "showTodayButton",
      type: "boolean",
      defaultValue: "false",
      description: "底部展示「回到今天」快捷按钮。",
    },
    {
      name: "footer",
      type: "ReactNode",
      defaultValue: "—",
      description: "自定义页脚插槽。",
    },
    {
      name: "variant",
      type: '"default" | "elevated" | "ghost"',
      defaultValue: '"default"',
      description: "卡片表面层次。",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      defaultValue: '"md"',
      description: "日期网格尺寸密度。",
    },
    {
      name: "radius",
      type: '"md" | "lg" | "full"',
      defaultValue: '"md"',
      description: "日期单元格圆角风格。",
    },
    {
      name: "accent",
      type: '"primary" | "signal"',
      defaultValue: '"primary"',
      description: "选中与区间高亮强调色。",
    },
    {
      name: "labels",
      type: "Partial<CalendarLabels>",
      defaultValue: "中文默认文案",
      description:
        "覆盖内部文案：previousMonth、nextMonth、selectYear、selectMonth、yearOption(year)、weekNumber、today。",
    },
    {
      name: "onValueChange",
      type: "(date: Date | null) => void",
      defaultValue: "—",
      description: "单日模式选中日期时触发。",
    },
    {
      name: "onRangeChange",
      type: "(range: DateRange) => void",
      defaultValue: "—",
      description: "区间模式起止变化时触发。",
    },
    {
      name: "onMonthChange",
      type: "(month: Date) => void",
      defaultValue: "—",
      description: "翻月、年月下拉或回到今天导致展示月份变化时触发。",
    },
  ],
  accessibility: [
    '每个日期按钮提供完整的本地化年月日 aria-label 与 aria-pressed 状态，今天标记 aria-current="date"。',
    "支持方向键移动日期、Home/End 跳至周首尾、PageUp/PageDown 跨月导航，焦点随跨月自动同步。",
    "年月下拉采用原生 <select> 并附带独立 aria-label，支持全键盘操作与无障碍读屏；全部内部文案可经 labels 覆盖。",
    "disabled 时日期与导航按钮使用原生 disabled，readOnly 时日期网格标记 aria-readonly。",
  ],
};
