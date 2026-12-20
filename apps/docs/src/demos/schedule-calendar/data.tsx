"use client";

import type {
  ScheduleCalendarEvent,
  ScheduleCalendarLink,
  ScheduleCalendarPerson,
  ScheduleCalendarTone,
} from "@matt-ui/motion";

const LENA: ScheduleCalendarPerson = {
  name: "Lena Lindqvist",
  avatar: "/demos/comments-panel/lena.jpg",
};
const JONAS: ScheduleCalendarPerson = {
  name: "Jonas Park",
  avatar: "/demos/comments-panel/jonas.jpg",
};
const MARA: ScheduleCalendarPerson = {
  name: "Mara Okafor",
  avatar: "/demos/comments-panel/mara.jpg",
};
const NOAH: ScheduleCalendarPerson = {
  name: "Noah Becker",
  avatar: "/demos/comments-panel/noah.jpg",
};
const SOFIA: ScheduleCalendarPerson = {
  name: "Sofia Marin",
  avatar: "/demos/comments-panel/sofia.jpg",
};
const THEO: ScheduleCalendarPerson = {
  name: "Theo Laurent",
  avatar: "/demos/comments-panel/theo.jpg",
};
const PR: ScheduleCalendarPerson = { name: "Priya Rao" };

function MeetIcon() {
  return (
    <svg aria-hidden="true" className="size-3.5" fill="none" viewBox="0 0 16 16">
      <rect fill="var(--ui-kept)" height="10" rx="2" width="9" x="1.5" y="3" />
      <path d="M10.5 6.3 14.5 4v8l-4-2.3V6.3Z" fill="var(--ui-trail)" />
      <rect fill="var(--ui-context-tools)" height="4" rx="1" width="3" x="1.5" y="3" />
    </svg>
  );
}

function ZoomIcon() {
  return (
    <svg aria-hidden="true" className="size-3.5" fill="none" viewBox="0 0 16 16">
      <rect fill="var(--ui-trail)" height="12" rx="3" width="12" x="2" y="2" />
      <rect fill="var(--ui-card)" height="5" rx="1" width="5" x="4.2" y="5.5" />
      <path d="M9.6 6.8 12 5.4v5.2L9.6 9.2V6.8Z" fill="var(--ui-card)" />
    </svg>
  );
}

const MEET: ScheduleCalendarLink = {
  label: "加入 Google Meet",
  href: "https://meet.google.com/abc-defg-hij",
  icon: <MeetIcon />,
};

const ZOOM: ScheduleCalendarLink = {
  label: "加入 Zoom",
  href: "https://zoom.us/j/9842103456",
  icon: <ZoomIcon />,
};

type EventSeed = [
  id: string,
  title: string,
  date: string,
  start: string,
  end: string,
  tone: ScheduleCalendarTone,
  people?: readonly ScheduleCalendarPerson[],
  link?: ScheduleCalendarLink,
];

const SEEDS: readonly EventSeed[] = [
  ["w-mon-1", "晨会同步", "2026-02-02", "09:00", "09:20", "blue"],
  [
    "w-mon-2",
    "迭代规划会",
    "2026-02-02",
    "10:00",
    "11:30",
    "violet",
    [LENA, JONAS, MARA, NOAH, SOFIA, THEO],
    MEET,
  ],
  ["w-mon-3", "与 Mara 午餐交流", "2026-02-02", "13:00", "14:00", "gray", [MARA]],
  ["w-mon-4", "架构评审 · 引擎组", "2026-02-02", "15:00", "16:00", "orange", [NOAH, JONAS], ZOOM],
  ["w-tue-1", "深度专注时段", "2026-02-03", "09:30", "11:00", "gray"],
  ["w-tue-2", "客户回访 · Northwind", "2026-02-03", "11:30", "12:30", "teal", [SOFIA, JONAS], MEET],
  ["w-tue-3", "设计评审会", "2026-02-03", "14:00", "15:00", "violet", [LENA, MARA, THEO], MEET],
  ["w-wed-1", "1:1 · Lena 与 Jonas", "2026-02-04", "10:00", "11:00", "teal", [LENA, JONAS], MEET],
  ["w-wed-2", "入职引导 · Theo", "2026-02-04", "11:30", "12:30", "violet", [THEO, NOAH], MEET],
  ["w-wed-3", "发布评审 Go / No-Go", "2026-02-04", "13:30", "14:00", "red", [LENA, NOAH, PR]],
  [
    "w-wed-4",
    "路线图评审",
    "2026-02-04",
    "15:00",
    "16:30",
    "orange",
    [LENA, SOFIA, MARA, NOAH, JONAS, THEO],
    ZOOM,
  ],
  ["w-thu-1", "晨会同步", "2026-02-05", "09:00", "09:20", "blue"],
  ["w-thu-2", "产品设计师面试", "2026-02-05", "11:00", "12:30", "orange", [MARA, PR], ZOOM],
  ["w-thu-3", "定价策略工作坊", "2026-02-05", "14:00", "15:30", "teal", [SOFIA, LENA, PR], MEET],
  ["w-fri-1", "投资人周报同步", "2026-02-06", "10:00", "11:00", "red", [LENA, PR], ZOOM],
  [
    "w-fri-2",
    "团队回顾会",
    "2026-02-06",
    "13:00",
    "14:00",
    "teal",
    [LENA, JONAS, MARA, NOAH, SOFIA],
    MEET,
  ],
  ["w-fri-3", "每周成果演示", "2026-02-06", "15:30", "16:30", "blue", [THEO, SOFIA, MARA], MEET],
  ["m-01", "季度 OKR 对齐", "2026-01-15", "10:00", "11:30", "violet"],
  ["m-02", "晨会同步", "2026-02-09", "09:00", "09:20", "blue"],
  ["m-03", "收件箱清零", "2026-02-09", "09:30", "10:30", "gray"],
  ["m-04", "客户案例沟通", "2026-02-09", "11:00", "12:00", "teal"],
  ["m-05", "招聘进度同步", "2026-02-09", "14:00", "15:00", "orange"],
  ["m-06", "组件库工作坊", "2026-02-10", "10:00", "11:30", "violet"],
  ["m-07", "与 Priya 咖啡会", "2026-02-10", "13:00", "14:00", "gray"],
  ["m-08", "晨会同步", "2026-02-11", "09:00", "09:20", "blue"],
  ["m-09", "深度专注时段", "2026-02-11", "09:30", "11:00", "gray"],
  ["m-10", "1:1 · Sofia", "2026-02-11", "11:30", "12:30", "teal"],
  ["m-11", "安全审计复盘", "2026-02-11", "14:00", "15:00", "red"],
  ["m-12", "月度规划会", "2026-02-12", "10:00", "11:30", "violet"],
  ["m-13", "Demo Day 彩排", "2026-02-13", "11:00", "12:00", "orange"],
  ["m-14", "文档整理冲刺", "2026-02-13", "14:00", "15:30", "gray"],
  ["m-15", "客户体验评审", "2026-02-18", "10:30", "11:30", "teal"],
  ["m-16", "全员同步会", "2026-02-20", "10:00", "11:00", "blue"],
  ["m-17", "月末复盘会", "2026-02-27", "14:00", "15:30", "violet"],
  ["m-18", "春季版本发布", "2026-03-10", "10:00", "11:30", "red"],
  ["m-19", "Q2 路线图启动", "2026-04-06", "10:00", "11:30", "orange"],
];

export const DEMO_SCHEDULE_EVENTS: readonly ScheduleCalendarEvent[] = SEEDS.map(
  ([id, title, date, start, end, tone, people, link]) => ({
    id,
    title,
    start: `${date}T${start}`,
    end: `${date}T${end}`,
    tone,
    people,
    link,
  }),
);

export interface CalendarFeedResponse {
  entries: {
    uid: string;
    subject: string;
    startsAt: string;
    endsAt: string;
    category: "engineering" | "design" | "release";
    attendees?: string[];
  }[];
}

export const CALENDAR_FEED_RESPONSE: CalendarFeedResponse = {
  entries: [
    {
      uid: "feed-1",
      subject: "Platform Standup",
      startsAt: "2026-02-04T09:00",
      endsAt: "2026-02-04T09:30",
      category: "engineering",
    },
    {
      uid: "feed-2",
      subject: "Design Critique",
      startsAt: "2026-02-04T10:30",
      endsAt: "2026-02-04T12:00",
      category: "design",
      attendees: ["Lena Lindqvist", "Mara Okafor"],
    },
    {
      uid: "feed-3",
      subject: "v2.4 Cut & Smoke Test",
      startsAt: "2026-02-05T14:00",
      endsAt: "2026-02-05T15:30",
      category: "release",
      attendees: ["Noah Becker", "Priya Rao"],
    },
  ],
};

const CATEGORY_TONE: Record<
  CalendarFeedResponse["entries"][number]["category"],
  ScheduleCalendarTone
> = {
  engineering: "blue",
  design: "violet",
  release: "red",
};

export const toScheduleData = (res: CalendarFeedResponse): readonly ScheduleCalendarEvent[] =>
  res.entries.map((entry) => ({
    id: entry.uid,
    title: entry.subject,
    start: entry.startsAt,
    end: entry.endsAt,
    tone: CATEGORY_TONE[entry.category],
    people: entry.attendees?.map((name) => ({ name })),
  }));
