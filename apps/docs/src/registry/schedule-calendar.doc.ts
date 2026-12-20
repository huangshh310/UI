/**
 * ScheduleCalendar 的文档数据。
 */
import type { ComponentDoc } from "./registry.types";

export const SCHEDULE_CALENDAR_DOC: ComponentDoc = {
  slug: "schedule-calendar",
  name: "Schedule Calendar",
  description:
    "支持日 / 周 / 月 / 年四视图切换的交互日程日历。数据由使用者提供并可经 adapter 从自有日程接口转换，提供时间轴网格、当前时间线、重叠事件分列、日视图详情侧栏以及加载 / 空 / 错误状态视图。",
  category: "display",
  registryName: "schedule-calendar",
  usage: `import { ScheduleCalendar, type ScheduleCalendarData } from "@/components/ui/schedule-calendar";

interface CalendarApiResponse {
  items: { uid: string; subject: string; startsAt: string; endsAt: string }[];
}

const toEvents = (res: CalendarApiResponse): ScheduleCalendarData =>
  res.items.map((item) => ({
    id: item.uid,
    title: item.subject,
    start: item.startsAt,
    end: item.endsAt,
  }));

export function TeamSchedule({ response, isLoading, error, refetch }: {
  response?: CalendarApiResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <ScheduleCalendar
      today="2026-02-04"
      defaultDate="2026-02-04"
      defaultView="week"
      data={response}
      adapter={toEvents}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onEventClick={(event) => openEventDrawer(event.id)}
    />
  );
}`,
  createdAt: "2026-12-20",
  specimens: [
    {
      slug: "clean-week",
      name: "Clean · 四视图日程日历",
      description:
        "默认周视图展示 08:00–18:00 时间轴、当前时间线、短日程虚线卡片、参会人头像叠层与快速入会链接，可随时切换日/月/年视图。",
      file: "schedule-calendar/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动加载骨架、空态与带重试的错误态；顶部视图切换与日期导航工具栏保持可见。",
      file: "schedule-calendar/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有日程接口",
      description:
        "data 直接传入后端日程 Feed，经 adapter 转换为 ScheduleCalendarData，同时演示 formatDate 与英文 labels 覆盖。",
      file: "schedule-calendar/adapter.tsx",
      directory: false,
    },
    {
      slug: "day-details",
      name: "日视图 · 迷你月历与会议详情侧栏",
      description:
        "切换至日视图后右侧展开迷你月历与当前选中会议详情卡，点击任意日程可实时切换详情与完整参会人列表。",
      file: "schedule-calendar/day-view.tsx",
      directory: false,
    },
    {
      slug: "classic-surface",
      name: "Classic · 托盘顶栏、胶囊控件与边框日程卡",
      description:
        'surface="classic" 采用浅灰外托盘、全胶囊形视图切换器与步进按钮，并为常规日程卡增加柔和描边与微阴影层次。',
      file: "schedule-calendar/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "ScheduleCalendarData | TSource",
      defaultValue: "—",
      description:
        "日程数据列表，包含 id、title、start/end（YYYY-MM-DDTHH:mm）、tone、people 与 link；缺省或为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => ScheduleCalendarData",
      defaultValue: "—",
      description: "把自有日程接口数据转换为 ScheduleCalendarData。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有数据为 success，无数据为 empty。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误态展示的错误信息。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "骨架",
      description: "替换默认加载态。",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "空态卡片",
      description: "替换默认空态。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态。",
    },
    {
      name: "labels",
      type: "Partial<ScheduleCalendarLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖视图名称、星期标题、导航按钮、入会链接与数据状态文案。",
    },
    {
      name: "view",
      type: '"day" | "week" | "month" | "year"',
      defaultValue: "—",
      description: "受控当前视图模式。",
    },
    {
      name: "defaultView",
      type: '"day" | "week" | "month" | "year"',
      defaultValue: '"week"',
      description: "非受控初始视图模式。",
    },
    {
      name: "onViewChange",
      type: "(view: ScheduleCalendarView) => void",
      defaultValue: "—",
      description: "切换视图模式时触发。",
    },
    {
      name: "date",
      type: "string",
      defaultValue: "—",
      description: "受控当前浏览锚点日期（YYYY-MM-DD）。",
    },
    {
      name: "defaultDate",
      type: "string",
      defaultValue: "today 或首条日程日期",
      description: "非受控初始浏览锚点日期（YYYY-MM-DD）。",
    },
    {
      name: "onDateChange",
      type: "(date: string) => void",
      defaultValue: "—",
      description: "翻页或选中新日期时触发。",
    },
    {
      name: "selectedEventId",
      type: "string | null",
      defaultValue: "—",
      description: "受控当前选中的日程 ID（日视图详情侧栏）。",
    },
    {
      name: "defaultSelectedEventId",
      type: "string | null",
      defaultValue: "—",
      description: "非受控初始选中的日程 ID。",
    },
    {
      name: "onSelectedEventIdChange",
      type: "(id: string | null) => void",
      defaultValue: "—",
      description: "选中或重置日程时触发。",
    },
    {
      name: "days",
      type: "5 | 7",
      defaultValue: "7",
      description: "周视图展示天数（工作日或整周）。",
    },
    {
      name: "startHour",
      type: "number",
      defaultValue: "8",
      description: "时间轴起始小时。",
    },
    {
      name: "endHour",
      type: "number",
      defaultValue: "18",
      description: "时间轴结束小时。",
    },
    {
      name: "today",
      type: "string",
      defaultValue: "首条日程日期或当天",
      description: "控制今日高亮与当前时间线所在日期（YYYY-MM-DD）。",
    },
    {
      name: "currentTime",
      type: "string",
      defaultValue: '"11:20"',
      description: "指定当前时间线所在时刻（HH:mm），便于 SSR 确定性展示。",
    },
    {
      name: "bar",
      type: "boolean",
      defaultValue: "true",
      description: "是否显示顶部工具栏。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉表面风格。",
    },
    {
      name: "palette",
      type: "Partial<Record<ScheduleCalendarTone, string>>",
      defaultValue: "语义 Token 色板",
      description: "按事件 tone 覆盖配色。",
    },
    {
      name: "formatDate",
      type: "(isoDate: string, view: ScheduleCalendarView) => string",
      defaultValue: "按视图与 labels 生成",
      description: "覆盖工具栏日期标题格式。",
    },
    {
      name: "formatTime",
      type: "(minutes: number) => string",
      defaultValue: "HH:mm",
      description: "覆盖时间轴与事件卡片时刻格式（输入为自 00:00 起的分钟数）。",
    },
    {
      name: "onEventClick",
      type: "(event: ScheduleCalendarEvent) => void",
      defaultValue: "—",
      description: "点击事件标题回调；传入后周视图事件标题也会作为交互按钮渲染。",
    },
  ],
  accessibility: [
    '视图切换与日期导航均使用原生 <fieldset> + <legend class="sr-only"> 与 aria-pressed 状态，当前周期下“今天”按钮自动禁用。',
    "加载态标记 aria-busy，错误态以 role=alert 播报；时间轴滚动容器配置 tabIndex={0} 与焦点环，支持纯键盘滚动。",
    "所有入会外链均校验 http:/https: 协议白名单，人名与标题采用 <bdi> 隔离双向文本方向，并完整遵循 prefers-reduced-motion。",
  ],
};
