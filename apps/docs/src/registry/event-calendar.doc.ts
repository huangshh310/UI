/**
 * EventCalendar 的文档数据。
 */
import EventCalendarAgendaDemo from "@/demos/event-calendar/agenda";
import EventCalendarBasicDemo from "@/demos/event-calendar/basic";
import EventCalendarCompactDemo from "@/demos/event-calendar/compact";
import EventCalendarWeekDemo from "@/demos/event-calendar/week-view";
import type { ComponentDoc } from "./registry.types";

export const EVENT_CALENDAR_DOC: ComponentDoc = {
  slug: "event-calendar",
  name: "EventCalendar",
  description:
    "多视图交互日程日历：支持月 / 周 / 日 / 议程四种视图切换、多色事件胶囊、底部快览详情条与新建日程触发，零第三方日期库依赖。",
  category: "display",
  registryName: "event-calendar",
  dependencies: ["class-variance-authority", "lucide-react"],
  usage: `import { EventCalendar } from "@/components/ui/event-calendar";

export function Demo() {
  return (
    <EventCalendar
      defaultDate={new Date(2026, 4, 12)}
      events={[
        {
          id: "1",
          title: "天青釉试烧复盘",
          start: new Date(2026, 4, 12, 10, 0),
          end: new Date(2026, 4, 12, 11, 30),
          tone: "signal",
        },
      ]}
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
      Demo: EventCalendarBasicDemo,
    },
    {
      slug: "week-view",
      name: "七日周视图排班",
      description: '通过 defaultView="week" 直入本周七栏排期视角，清晰对照每日日程密度。',
      file: "event-calendar/week-view.tsx",
      Demo: EventCalendarWeekDemo,
      directory: false,
    },
    {
      slug: "agenda",
      name: "月度议程清单",
      description:
        '使用 defaultView="agenda" 呈现按时间排序的高密度议程列表，适合移动端与策展清单。',
      file: "event-calendar/agenda.tsx",
      Demo: EventCalendarAgendaDemo,
      directory: false,
    },
    {
      slug: "compact",
      name: "紧凑密度规格",
      description: '设置 size="compact" 收缩格高与字号，适合嵌入侧边工作台或双栏布局。',
      file: "event-calendar/compact.tsx",
      Demo: EventCalendarCompactDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "events",
      type: "CalendarEvent[]",
      defaultValue: "必填",
      description:
        "日程数组，包含 id、title、start、end、allDay、tone、location、category 与 description",
    },
    {
      name: "view / defaultView / onViewChange",
      type: '"month" | "week" | "day" | "agenda"',
      defaultValue: '"month"',
      description: "受控或非受控视图模式及切换回调",
    },
    {
      name: "date / defaultDate / today / onDateChange",
      type: "Date",
      defaultValue: "首个事件日期",
      description: "当前浏览锚点日期、高亮“今天”的基准日期与翻页回调",
    },
    {
      name: "onEventClick / onCreateEvent",
      type: "(event) => void / (date) => void",
      defaultValue: "undefined",
      description: "点击日程胶囊与点击「新建日程」按钮的回调",
    },
    {
      name: "size / showDetailPanel",
      type: '"default" | "compact" / boolean',
      defaultValue: '"default" / true',
      description: "网格紧凑密度与是否展示底部选中日程详情条",
    },
  ],
  accessibility: [
    "根容器使用 <section> 并配合 useId() 生成唯一可访问名称，避免同页多实例触发地标冲突。",
    "视图切换钮使用 <fieldset> + aria-pressed，日程胶囊与翻页控件全程支持键盘焦点环。",
  ],
};
