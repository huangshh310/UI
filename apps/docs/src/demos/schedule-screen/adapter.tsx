"use client";

import { ScheduleScreen, type ScheduleScreenData } from "@matt-ui/screens";
import { RAW_CALENDAR_FEED, type RawCalendarFeed } from "./data";

const adaptCalendarFeed = (raw: RawCalendarFeed): ScheduleScreenData => ({
  title: raw.boardName,
  timezoneLabel: raw.tz,
  anchorDate: raw.focusDay,
  meetings: raw.entries.map((entry) => ({
    id: entry.uid,
    title: entry.topic,
    date: entry.day,
    startTime: entry.from,
    endTime: entry.to,
    location: entry.room,
    joinUrl: entry.link,
    startsInMinutes: entry.minutesLeft,
    upcoming: entry.minutesLeft !== undefined,
    attendees: entry.participants.map((name, idx) => ({
      id: `${entry.uid}-p-${idx}`,
      name,
      status: "accepted",
    })),
  })),
});

export default function ScheduleScreenAdapterDemo() {
  return (
    <ScheduleScreen
      data={RAW_CALENDAR_FEED}
      adapter={adaptCalendarFeed}
      labels={{
        upcomingHeading: "即将开启的发布例会",
        createMeetingAction: "预约例会",
      }}
    />
  );
}
