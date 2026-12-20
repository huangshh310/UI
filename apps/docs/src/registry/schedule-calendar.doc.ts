/**
 * ScheduleCalendar 的文档数据。
 */
import ScheduleCalendarBasicDemo from "@/demos/schedule-calendar/basic";
import ScheduleCalendarClassicDemo from "@/demos/schedule-calendar/classic";
import ScheduleCalendarDayViewDemo from "@/demos/schedule-calendar/day-view";
import type { ComponentDoc } from "./registry.types";

export const SCHEDULE_CALENDAR_DOC: ComponentDoc = {
  slug: "schedule-calendar",
  name: "Schedule Calendar",
  description:
    "支持日 / 周 / 月 / 年四视图切换的交互日程日历，提供时间轴网格、粉红当前时间线、重叠日程自动分列、短日程虚线卡片、日视图迷你月历与会议详情侧栏，并提供 Clean 与 Classic 双表面样式。",
  category: "display",
  registryName: "schedule-calendar",
  dependencies: ["lucide-react", "motion"],
  usage: `import { ScheduleCalendar } from "@/components/ui/schedule-calendar";

export function Demo() {
  return (
    <ScheduleCalendar
      today="2026-02-04"
      defaultDate="2026-02-04"
      defaultView="week"
      events={[
        {
          id: "1",
          title: "路线图评审",
          start: "2026-02-04T15:00",
          end: "2026-02-04T16:30",
          tone: "orange",
        },
      ]}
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
      Demo: ScheduleCalendarBasicDemo,
    },
    {
      slug: "day-details",
      name: "日视图 · 迷你月历与会议详情侧栏",
      description:
        "切换至日视图后右侧展开迷你月历与当前选中会议详情卡，点击任意日程可实时切换详情与完整参会人列表。",
      file: "schedule-calendar/day-view.tsx",
      Demo: ScheduleCalendarDayViewDemo,
      directory: false,
    },
    {
      slug: "classic-surface",
      name: "Classic · 托盘顶栏、胶囊控件与边框日程卡",
      description:
        'surface="classic" 采用浅灰外托盘、全胶囊形视图切换器与步进按钮，并为常规日程卡增加柔和描边与微阴影层次。',
      file: "schedule-calendar/classic.tsx",
      Demo: ScheduleCalendarClassicDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "events",
      type: "readonly ScheduleCalendarEvent[]",
      defaultValue: "必填",
      description:
        "日程数据列表，包含 id、title、start/end（YYYY-MM-DDTHH:mm）、tone、people 与 link。",
    },
    {
      name: "view / defaultView / onViewChange",
      type: '"day" | "week" | "month" | "year"',
      defaultValue: '"week"',
      description: "受控或非受控当前视图模式及切换回调。",
    },
    {
      name: "date / defaultDate / onDateChange",
      type: "string (YYYY-MM-DD)",
      defaultValue: "today 或首条日程日期",
      description: "当前浏览锚点日期与翻页变更回调。",
    },
    {
      name: "days / startHour / endHour",
      type: "5 | 7 / number / number",
      defaultValue: "7 / 8 / 18",
      description: "周视图展示天数（工作日或整周）以及时间轴起止小时边界。",
    },
    {
      name: "today / currentTime",
      type: "string (YYYY-MM-DD) / string (HH:mm)",
      defaultValue: '首条日程日期 / "11:20"',
      description: "控制粉红色今日高亮与当前时间线位置，便于服务端渲染与确定性展示。",
    },
    {
      name: "surface / bar / onEventClick",
      type: '"clean" | "classic" / boolean / (event) => void',
      defaultValue: '"clean" / true / -',
      description: "切换 Clean / Classic 表面风格、隐藏顶部工具栏，或监听事件标题点击。",
    },
  ],
  accessibility: [
    '视图切换与日期导航均使用原生 <fieldset> + <legend class="sr-only"> 与 aria-pressed 状态，当前周期下“今天”按钮自动禁用。',
    "时间轴滚动容器配置 tabIndex={0} 与焦点环，支持纯键盘滚动；月视图与年视图日期按钮在 aria-label 中播报日期与当日日程数。",
    "所有入会外链均校验 http:/https: 协议白名单，人名与标题采用 <bdi> 隔离双向文本方向，并完整遵循 prefers-reduced-motion。",
  ],
};
