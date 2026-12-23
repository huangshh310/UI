import type { ScheduleScreenData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export const SCHEDULE_SHELL_DATA = APP_SHELL_SAMPLE_DATA;

export const SCHEDULE_SAMPLE_DATA: ScheduleScreenData = {
  title: "会议日程工作台",
  subtitle: "集中查看即将开始的会议、按日/周/月/年排期并一键加入线上会议室。",
  timezoneLabel: "Asia/Shanghai · UTC+08:00",
  anchorDate: "2026-12-22",
  meetings: [
    {
      id: "mtg-q4-review",
      title: "Q4 产品路线与交付复盘",
      date: "2026-12-22",
      startTime: "10:00",
      endTime: "11:00",
      startsInMinutes: 12,
      upcoming: true,
      location: "线上会议室 A",
      joinUrl: "https://meet.nova.example/q4-roadmap-review",
      category: "产品评审",
      tone: "primary",
      summary: "汇总第四季度各产品线交付完成率，确认下一季度重点研发预算与里程碑。",
      attendees: [
        { id: "p-1", name: "林澈", role: "产品负责人", initials: "LC", status: "accepted" },
        { id: "p-2", name: "周砚", role: "前端架构师", initials: "ZY", status: "accepted" },
        { id: "p-3", name: "沈知微", role: "设计系统负责人", initials: "SZ", status: "tentative" },
        { id: "p-4", name: "顾明川", role: "测试负责人", initials: "GM", status: "pending" },
      ],
      agenda: [
        {
          id: "ag-1",
          title: "Q4 关键指标达成情况同步",
          duration: "15 分钟",
          owner: "林澈",
          completed: true,
        },
        { id: "ag-2", title: "多框架内核演进方案对齐", duration: "25 分钟", owner: "周砚" },
        { id: "ag-3", title: "Q1 发布节奏与风险清单确认", duration: "20 分钟", owner: "沈知微" },
      ],
    },
    {
      id: "mtg-design-audit",
      title: "深色主题与无障碍对比度巡检",
      date: "2026-12-22",
      startTime: "14:30",
      endTime: "15:15",
      startsInMinutes: 145,
      upcoming: true,
      location: "线上会议室 B",
      joinUrl: "https://meet.nova.example/a11y-contrast-audit",
      category: "设计走查",
      tone: "success",
      summary: "逐项复核新增屏幕组件在浅色与深色双主题下的文本对比度、焦点环与键盘可达性。",
      attendees: [
        { id: "p-3", name: "沈知微", role: "设计系统负责人", initials: "SZ", status: "accepted" },
        { id: "p-5", name: "许嘉言", role: "无障碍工程师", initials: "XJ", status: "accepted" },
      ],
      agenda: [
        { id: "ag-4", title: "柔和徽章与辅助文字对比度抽检", duration: "20 分钟", owner: "沈知微" },
        { id: "ag-5", title: "键盘焦点环与滚动容器聚焦测试", duration: "25 分钟", owner: "许嘉言" },
      ],
    },
    {
      id: "mtg-customer-sync",
      title: "北极星云企业版接入架构沟通",
      date: "2026-12-23",
      startTime: "11:00",
      endTime: "12:00",
      upcoming: true,
      countdownLabel: "明天 11:00",
      location: "3F 梧桐会议室 · 同步线上",
      joinUrl: "https://meet.nova.example/polaris-enterprise-sync",
      category: "客户方案",
      tone: "warning",
      summary: "讨论私有化部署单点登录配置、权限边界与首批试点团队上线时间表。",
      attendees: [
        { id: "p-1", name: "林澈", role: "产品负责人", initials: "LC", status: "accepted" },
        { id: "p-6", name: "陆景深", role: "解决方案架构师", initials: "LJ", status: "accepted" },
        { id: "p-7", name: "陈屿", role: "客户技术负责人", initials: "CY", status: "pending" },
      ],
      agenda: [
        { id: "ag-6", title: "单点登录与角色映射方案确认", duration: "30 分钟", owner: "陆景深" },
        { id: "ag-7", title: "试点团队数据迁移排期", duration: "30 分钟", owner: "陈屿" },
      ],
    },
    {
      id: "mtg-infra-drill",
      title: "网关限流与降级演练复盘",
      date: "2026-12-24",
      startTime: "16:00",
      endTime: "17:00",
      location: "线上运维频道",
      joinUrl: "https://meet.nova.example/infra-drill-recap",
      category: "稳定性",
      tone: "muted",
      summary: "分析高峰流量回放表现，补齐核心队列告警阈值。",
      attendees: [
        { id: "p-2", name: "周砚", role: "前端架构师", initials: "ZY", status: "accepted" },
        { id: "p-8", name: "韩凛", role: "平台稳定性工程师", initials: "HL", status: "accepted" },
      ],
    },
    {
      id: "mtg-sprint-kickoff",
      title: "Sprint 27 迭代计划会",
      date: "2026-12-25",
      startTime: "10:30",
      endTime: "11:30",
      location: "2F 晨曦会议室",
      category: "迭代规划",
      tone: "primary",
      attendees: [
        { id: "p-1", name: "林澈", initials: "LC", status: "accepted" },
        { id: "p-4", name: "顾明川", initials: "GM", status: "accepted" },
      ],
    },
    {
      id: "mtg-nov-recap",
      title: "11 月核心指标月度经营例会",
      date: "2026-11-26",
      startTime: "15:00",
      endTime: "16:30",
      location: "线上大会议室",
      category: "月度经营",
      tone: "muted",
    },
    {
      id: "mtg-oct-arch",
      title: "十月组件库底层架构评审",
      date: "2026-10-18",
      startTime: "14:00",
      endTime: "15:30",
      location: "线上会议室 A",
      category: "架构评审",
      tone: "success",
    },
  ],
};

export interface RawCalendarFeed {
  boardName: string;
  tz: string;
  focusDay: string;
  entries: {
    uid: string;
    topic: string;
    day: string;
    from: string;
    to: string;
    room: string;
    link?: string;
    minutesLeft?: number;
    participants: string[];
  }[];
}

export const RAW_CALENDAR_FEED: RawCalendarFeed = {
  boardName: "研发中心共享日程",
  tz: "UTC+08:00",
  focusDay: "2026-12-22",
  entries: [
    {
      uid: "feed-1",
      topic: "版本发布窗口核对",
      day: "2026-12-22",
      from: "11:00",
      to: "11:45",
      room: "发布值班室",
      link: "https://meet.nova.example/release-window",
      minutesLeft: 25,
      participants: ["周砚", "顾明川"],
    },
    {
      uid: "feed-2",
      topic: "性能压测指标对齐",
      day: "2026-12-23",
      from: "15:00",
      to: "16:00",
      room: "性能实验室",
      participants: ["韩凛", "林澈"],
    },
  ],
};
