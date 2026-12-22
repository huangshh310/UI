"use client";

import { ScheduleScreen } from "@matt-ui/ui";
import { useState } from "react";
import { SCHEDULE_SAMPLE_DATA, SCHEDULE_SHELL_DATA } from "./data";

export default function ScheduleScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <ScheduleScreen
        shell="inset"
        shellData={SCHEDULE_SHELL_DATA}
        data={SCHEDULE_SAMPLE_DATA}
        defaultSelectedMeetingId="mtg-q4-review"
        onViewChange={(view) => setLastEvent(`切换日程视图：${view}`)}
        onNavigatePeriod={(dir, nextDate, view) =>
          setLastEvent(`翻页导航（${dir} / ${view}）：定位至 ${nextDate}`)
        }
        onSelectMeeting={(meeting) =>
          setLastEvent(meeting ? `查看会议详情：${meeting.title}` : "已关闭会议详情侧栏")
        }
        onJoinMeeting={(meeting) => setLastEvent(`一键入会：${meeting.title}`)}
        onCreateMeeting={(contextDate) => setLastEvent(`准备在 ${contextDate} 新建会议`)}
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
