/**
 * EventCalendar 示例数据：工作室排期、周视图、紧凑视图、议程清单与后端原始日程结构。
 */
import type { EventCalendarItem } from "@matt-ui/ui";

export const STUDIO_EVENTS: EventCalendarItem[] = [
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

export const WEEK_EVENTS: EventCalendarItem[] = [
  {
    id: "w-1",
    title: "釉料球磨配比实验",
    start: new Date(2026, 4, 11, 9, 30),
    end: new Date(2026, 4, 11, 11, 30),
    tone: "signal",
    location: "配釉室",
  },
  {
    id: "w-2",
    title: "画册纸张手感盲测",
    start: new Date(2026, 4, 12, 13, 30),
    end: new Date(2026, 4, 12, 15, 0),
    tone: "info",
    location: "平面设计桌",
  },
  {
    id: "w-3",
    title: "素坯修足与落款",
    start: new Date(2026, 4, 13, 10, 0),
    end: new Date(2026, 4, 13, 12, 30),
    tone: "success",
    location: "二号工作台",
  },
  {
    id: "w-4",
    title: "展台亚克力罩验收",
    start: new Date(2026, 4, 15, 16, 0),
    end: new Date(2026, 4, 15, 17, 30),
    tone: "warning",
    location: "主展厅 A 区",
  },
  {
    id: "w-5",
    title: "周末开放日导览",
    start: new Date(2026, 4, 16, 14, 0),
    end: new Date(2026, 4, 16, 17, 0),
    tone: "signal",
    location: "庭院展室",
  },
];

export const COMPACT_EVENTS: EventCalendarItem[] = [
  {
    id: "cm-1",
    title: "釉面测色",
    start: new Date(2026, 4, 8, 10, 0),
    tone: "signal",
  },
  {
    id: "cm-2",
    title: "样片寄送",
    start: new Date(2026, 4, 12, 14, 0),
    tone: "success",
  },
  {
    id: "cm-3",
    title: "展签校对",
    start: new Date(2026, 4, 19, 11, 0),
    tone: "info",
  },
  {
    id: "cm-4",
    title: "巡检封仓",
    start: new Date(2026, 4, 25, 16, 0),
    tone: "warning",
  },
];

export const AGENDA_EVENTS: EventCalendarItem[] = [
  {
    id: "a-1",
    title: "春季陶艺驻留开营仪式",
    start: new Date(2026, 4, 4, 10, 0),
    end: new Date(2026, 4, 4, 12, 0),
    tone: "signal",
    location: "山谷驻留馆",
    category: "公开活动",
  },
  {
    id: "a-2",
    title: "柴窑装窑与点火守夜",
    start: new Date(2026, 4, 10, 18, 0),
    end: new Date(2026, 4, 10, 23, 30),
    tone: "warning",
    location: "龙窑坡",
    category: "窑事",
  },
  {
    id: "a-3",
    title: "开窑品鉴与编号建档",
    start: new Date(2026, 4, 17, 9, 0),
    end: new Date(2026, 4, 17, 12, 30),
    tone: "success",
    location: "档案室",
    category: "入藏",
  },
  {
    id: "a-4",
    title: "对谈：器物、触感与日常节律",
    start: new Date(2026, 4, 24, 15, 0),
    end: new Date(2026, 4, 24, 17, 0),
    tone: "info",
    location: "阶梯放映厅",
    category: "沙龙",
  },
];

/** 后端返回的原始日程结构，字段命名由业务接口决定 */
export interface BookingApiRow {
  booking_id: string;
  room: string;
  purpose: string;
  starts_at: string;
  ends_at: string;
  confirmed: boolean;
}

export const BOOKING_API_ROWS: BookingApiRow[] = [
  {
    booking_id: "bk-301",
    room: "Kiln room 3",
    purpose: "Glaze firing review",
    starts_at: "2026-05-11T10:00:00",
    ends_at: "2026-05-11T11:30:00",
    confirmed: true,
  },
  {
    booking_id: "bk-302",
    room: "Hall B",
    purpose: "Lighting rehearsal",
    starts_at: "2026-05-13T14:00:00",
    ends_at: "2026-05-13T16:00:00",
    confirmed: false,
  },
  {
    booking_id: "bk-303",
    room: "Photo studio",
    purpose: "Catalog shoot",
    starts_at: "2026-05-20T09:30:00",
    ends_at: "2026-05-20T12:00:00",
    confirmed: true,
  },
];

/** 把后端预订记录转换为日程：未确认的预订用警示色 */
export const toCalendarItems = (rows: BookingApiRow[]): EventCalendarItem[] =>
  rows.map((row) => ({
    id: row.booking_id,
    title: row.purpose,
    start: new Date(row.starts_at),
    end: new Date(row.ends_at),
    location: row.room,
    tone: row.confirmed ? "success" : "warning",
  }));
