"use client";

import { EventCalendar } from "@matt-ui/ui";
import { AGENDA_EVENTS } from "./data";

export default function EventCalendarAgendaDemo() {
  return (
    <div className="w-full max-w-3xl">
      <EventCalendar
        aria-label="驻留议程日历"
        data={AGENDA_EVENTS}
        defaultView="agenda"
        defaultDate={new Date(2026, 4, 12)}
        today={new Date(2026, 4, 12)}
        heading="2026年5月 · 驻留议程清单"
      />
    </div>
  );
}
