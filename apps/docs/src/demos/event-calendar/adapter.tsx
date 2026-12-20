"use client";

/**
 * 示例：EventCalendar 直接接收后端预订记录，经 adapter 转换为日程；
 * 同时演示受控视图与日期、英文 labels 与 formatDate 覆盖。
 */
import { EventCalendar, type EventCalendarView } from "@matt-ui/ui";
import { useState } from "react";
import { BOOKING_API_ROWS, toCalendarItems } from "./data";

const monthTitle = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" });
const dayTitle = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" });
const shortTitle = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
const badge = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
});
const time = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" });

const FORMATTERS = { month: monthTitle, day: dayTitle, short: shortTitle, badge, time };

export default function EventCalendarAdapterDemo() {
  const [view, setView] = useState<EventCalendarView>("week");
  const [date, setDate] = useState(() => new Date(2026, 4, 12));

  return (
    <div className="w-full max-w-4xl">
      <EventCalendar
        data={BOOKING_API_ROWS}
        adapter={toCalendarItems}
        view={view}
        onViewChange={setView}
        date={date}
        onDateChange={setDate}
        today={new Date(2026, 4, 12)}
        formatDate={(value, format) => FORMATTERS[format].format(value)}
        labels={{
          region: "Studio bookings",
          today: "Today",
          previous: "Previous",
          next: "Next",
          viewGroup: "Calendar view",
          viewMonth: "Month",
          viewWeek: "Week",
          viewDay: "Day",
          viewAgenda: "Agenda",
          closeDetail: "Close details",
          allDay: "All day",
          weekdays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
          dayCount: (count) => `${count} ${count === 1 ? "booking" : "bookings"}`,
          dayEmpty: "No bookings on this day.",
          agendaEmpty: "No bookings this month.",
          more: (count) => `${count} more bookings`,
        }}
      />
    </div>
  );
}
