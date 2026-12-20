/**
 * EventCalendar 的文档数据。
 */
import type { ComponentDoc } from "./registry.types";

export const EVENT_CALENDAR_DOC: ComponentDoc = {
  slug: "event-calendar",
  name: "EventCalendar",
  description:
    "多视图交互日程日历：支持月 / 周 / 日 / 议程四种视图切换、多色事件胶囊、底部快览详情条与新建日程触发，零第三方日期库依赖；数据可经 adapter 转换并支持加载/空/错误状态，视图、日期与选中日程均可受控。",
  category: "display",
  registryName: "event-calendar",
  usage: `import { useState } from "react";
import { EventCalendar, type EventCalendarItem } from "@/components/ui/event-calendar";

// 业务接口返回的原始预订记录，字段命名由你的后端决定
interface BookingRow {
  booking_id: string;
  purpose: string;
  starts_at: string;
  ends_at: string;
  room: string;
}

const toCalendarItems = (rows: BookingRow[]): EventCalendarItem[] =>
  rows.map((row) => ({
    id: row.booking_id,
    title: row.purpose,
    start: new Date(row.starts_at),
    end: new Date(row.ends_at),
    location: row.room,
  }));

export function StudioCalendar({ rows, isLoading, error, refetch, openCreateDialog }: {
  rows?: BookingRow[];
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  openCreateDialog: (date: Date) => void;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  return (
    <EventCalendar
      data={rows}
      adapter={toCalendarItems}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      today={new Date()}
      selectedEventId={selected}
      onSelectedEventChange={setSelected}
      onCreateEvent={openCreateDialog}
    />
  );
}`,
  createdAt: "2026-12-09",
  specimens: [
    {
      slug: "basic",
      name: "工作室多视图排期日历",
      description: "完整月 / 周 / 日 / 议程视图切换、点击事件展开详情条，并支持快捷「新建日程」。",
      file: "event-calendar/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动日历区域的加载骨架、空态与带重试的错误态；工具栏在各状态下保持可用。",
      file: "event-calendar/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入后端预订记录",
      description:
        "data 直接传入后端预订记录，adapter 转换为 EventCalendarItem；同时演示受控视图与日期、formatDate 与英文 labels。",
      file: "event-calendar/adapter.tsx",
      directory: false,
    },
    {
      slug: "week-view",
      name: "七日周视图排班",
      description: '通过 defaultView="week" 直入本周七栏排期视角，清晰对照每日日程密度。',
      file: "event-calendar/week-view.tsx",
      directory: false,
    },
    {
      slug: "agenda",
      name: "月度议程清单",
      description:
        '使用 defaultView="agenda" 呈现按时间排序的高密度议程列表，适合移动端与策展清单。',
      file: "event-calendar/agenda.tsx",
      directory: false,
    },
    {
      slug: "compact",
      name: "紧凑密度规格",
      description: '设置 size="compact" 收缩格高与字号，适合嵌入侧边工作台或双栏布局。',
      file: "event-calendar/compact.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "EventCalendarItem[] | TSource",
      defaultValue: "—",
      description:
        "日程数组，包含 id、title、start，可选 end、allDay、tone、location、category 与 description；为空时进入空态",
    },
    {
      name: "adapter",
      type: "(source: TSource) => EventCalendarItem[]",
      defaultValue: "—",
      description: "把自有接口数据转换为日程数组；提供时 data 可以是任意结构",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有日程为 success，无日程为 empty",
    },
    { name: "error", type: "ReactNode", defaultValue: "—", description: "错误态展示的错误信息" },
    {
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "骨架",
      description: "替换默认加载态",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "空态卡片",
      description: "替换默认空态",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态",
    },
    {
      name: "view",
      type: '"month" | "week" | "day" | "agenda"',
      defaultValue: "—",
      description: "受控视图模式",
    },
    {
      name: "defaultView",
      type: '"month" | "week" | "day" | "agenda"',
      defaultValue: '"month"',
      description: "非受控初始视图",
    },
    { name: "date", type: "Date", defaultValue: "—", description: "受控的浏览锚点日期" },
    { name: "defaultDate", type: "Date", defaultValue: "today", description: "非受控初始日期" },
    {
      name: "today",
      type: "Date",
      defaultValue: "当前时间",
      description: "高亮与「今天」按钮的基准日期；SSR 场景建议显式传入避免水合差异",
    },
    {
      name: "selectedEventId",
      type: "string | null",
      defaultValue: "—",
      description: "受控的选中日程 id",
    },
    {
      name: "defaultSelectedEventId",
      type: "string | null",
      defaultValue: "null",
      description: "非受控的初始选中日程 id",
    },
    {
      name: "size",
      type: '"default" | "compact"',
      defaultValue: '"default"',
      description: "网格密度",
    },
    {
      name: "showDetailPanel",
      type: "boolean",
      defaultValue: "true",
      description: "是否在底部展示选中日程的详情条",
    },
    {
      name: "heading",
      type: "ReactNode",
      defaultValue: "按视图显示年月、周次或日期",
      description: "自定义工具栏标题",
    },
    {
      name: "formatDate",
      type: '(date: Date, format: "month" | "day" | "short" | "badge" | "time") => string',
      defaultValue: "固定中文格式",
      description: "覆盖标题、日期徽标与时刻的格式化",
    },
    {
      name: "labels",
      type: "Partial<EventCalendarLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖内部文案（今天、翻页、视图名、星期、新建日程、计数与空提示、状态文案等）",
    },
    { name: "className", type: "string", defaultValue: "—", description: "追加到根节点的类名" },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮",
    },
    {
      name: "onViewChange",
      type: "(view: EventCalendarView) => void",
      defaultValue: "—",
      description: "切换视图时触发",
    },
    {
      name: "onDateChange",
      type: "(date: Date) => void",
      defaultValue: "—",
      description: "翻页或回到今天时触发，回传当日零点",
    },
    {
      name: "onSelectedEventChange",
      type: "(id: string | null) => void",
      defaultValue: "—",
      description: "选中日程变化时触发；再次点击或关闭详情时为 null",
    },
    {
      name: "onEventClick",
      type: "(event: EventCalendarItem) => void",
      defaultValue: "—",
      description: "点击日程时触发",
    },
    {
      name: "onCreateEvent",
      type: "(date: Date) => void",
      defaultValue: "—",
      description: "提供时工具栏渲染「新建日程」按钮，点击回传当前基准日期",
    },
  ],
  accessibility: [
    "根容器是带可访问名称的 <section>（labels.region，可用原生 aria-label 覆盖以区分同页多实例），加载态标记 aria-busy，错误态以 role=alert 播报。",
    "视图切换钮使用 <fieldset> + aria-pressed，日程胶囊与翻页控件全程支持键盘焦点环。",
    "月视图溢出计数附带读屏文案，全部文案可经 labels 本地化。",
  ],
};
