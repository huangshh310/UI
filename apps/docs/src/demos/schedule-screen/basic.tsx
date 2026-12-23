"use client";

import { ScheduleScreen } from "@matt-ui/screens";
import { SCHEDULE_SAMPLE_DATA, SCHEDULE_SHELL_DATA } from "./data";

const noop = () => undefined;

export default function ScheduleScreenBasicDemo() {
  return (
    <ScheduleScreen
      shell="inset"
      shellData={SCHEDULE_SHELL_DATA}
      data={SCHEDULE_SAMPLE_DATA}
      defaultSelectedMeetingId="mtg-q4-review"
      onViewChange={noop}
      onNavigatePeriod={noop}
      onSelectMeeting={noop}
      onJoinMeeting={noop}
      onCreateMeeting={noop}
    />
  );
}
