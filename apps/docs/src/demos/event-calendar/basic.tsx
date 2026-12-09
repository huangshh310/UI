"use client";

import { useState } from "react";
import { EventCalendar, type CalendarEvent } from "@matt-ui/ui";

const INITIAL_EVENTS: CalendarEvent[] = [
  {
    id: "studio-1",
    title: "天青釉还原窑试烧复盘",
    start: new Date(2026, 4, 5, 10, 0),
    end: new Date(2026, 4, 5, 11, 30),
    tone: "signal",
    location: "南翼三号窑房",
    category: "工艺评审",
    description: "比对 1280℃ 保温段气氛曲线，记录开片密度与釉层通透度。",
  },
  {
    id: "studio-2",
    title: "秋展动线与顶光预演",
    start: new Date(2026, 4, 12, 14, 0),
    end: new Date(2026, 4, 12, 16, 30),
    tone: "info",
    location: "主展厅 B 区",
    category: "策展",
    description: "校准 3000K 轨道射灯角度，测试暗面器物阴影层次。",
  },
  {
    id: "studio-3",
    title: "器物静物棚拍日",
    start: new Date(2026, 4, 12, 9, 30),
    end: new Date(2026, 4, 12, 12, 0),
    tone: "success",
    location: "自然光影棚",
    category: "影像",
    description: "拍摄冰裂茶碗与粗陶花器画册主视觉。",
  },
  {
    id: "studio-4",
    title: "手作木匣打样验收",
    start: new Date(2026, 4, 15, 15, 0),
    end: new Date(2026, 4, 15, 17, 0),
    tone: "warning",
    location: "木作工坊",
    category: "包装",
  },
  {
    id: "studio-5",
    title: "藏家预展沙龙",
    start: new Date(2026, 4, 21, 18, 30),
    end: new Date(2026, 4, 21, 21, 0),
    tone: "signal",
    location: "庭院茶室",
    category: "活动",
    description: "限量 24 席茶器品鉴与主理人导览。",
  },
  {
    id: "studio-6",
    title: "终审封箱与物流发运",
    start: new Date(2026, 4, 26, 0, 0),
    end: new Date(2026, 4, 26, 23, 59),
    allDay: true,
    tone: "destructive",
    location: "恒湿库房",
    category: "节点",
  },
];

export default function EventCalendarBasicDemo() {
  const [events, setEvents] = useState<CalendarEvent[]>(INITIAL_EVENTS);

  const handleCreate = (anchor: Date) => {
    const seq = events.length + 1;
    const created: CalendarEvent = {
      id: `studio-new-${seq}`,
      title: `临时工艺加场 #${seq}`,
      start: new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate(), 16, 0),
      end: new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate(), 17, 30),
      tone: "info",
      location: "一号拉坯台",
      category: "加场",
      description: "通过快捷「新建日程」即时写入工作室排期表。",
    };
    setEvents((prev) => [...prev, created]);
  };

  return (
    <div className="w-full max-w-5xl">
      <EventCalendar
        events={events}
        defaultDate={new Date(2026, 4, 12)}
        today={new Date(2026, 4, 12)}
        onCreateEvent={handleCreate}
      />
    </div>
  );
}
