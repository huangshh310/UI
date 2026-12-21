import type { LiveGroup, LiveItem, LivePerson } from "@matt-ui/motion";

export const LAUNCH_PEOPLE: LivePerson[] = [
  { id: "me", name: "我", initials: "我", hue: 250 },
  { id: "lin", name: "林默", initials: "LM", hue: 150 },
  { id: "zhou", name: "周然", initials: "ZR", hue: 60 },
  { id: "gu", name: "顾川", initials: "GC", hue: 200 },
  { id: "su", name: "苏晴", initials: "SQ", hue: 330 },
];

export const LAUNCH_GROUPS: LiveGroup[] = [
  { id: "design", label: "设计", hue: 300 },
  { id: "build", label: "研发", hue: 240 },
  { id: "launch", label: "发布", hue: 50 },
];

export const LAUNCH_INITIAL_ITEMS: LiveItem[] = [
  { id: "l-1", title: "终审定价页视觉与暗色对比度", group: "design", by: "su" },
  { id: "l-2", title: "上线计费回调 Webhook 重试", group: "build", by: "zhou" },
  { id: "l-3", title: "配置公开接口速率限制策略", group: "build", by: "gu" },
  { id: "l-4", title: "撰写 v2.4 版本更新日志", group: "launch", by: "lin" },
  { id: "l-5", title: "排期发布日社群宣发动态", group: "launch", by: "me" },
  { id: "l-6", title: "冻结数据接口 Schema 变更", group: "build", by: "gu", done: true },
  { id: "l-7", title: "完成首页首屏动效帧率验收", group: "design", by: "su", done: true },
];

export type LaunchReplayStep =
  { delayMs: number; kind: "add"; item: LiveItem } | { delayMs: number; kind: "done"; id: string };

export const LAUNCH_REPLAY_STEPS: LaunchReplayStep[] = [
  {
    delayMs: 2600,
    kind: "add",
    item: {
      id: "l-live-1",
      title: "录制 20 秒核心交互演示短片",
      group: "launch",
      by: "lin",
    },
  },
  { delayMs: 5600, kind: "done", id: "l-2" },
  {
    delayMs: 8800,
    kind: "add",
    item: {
      id: "l-live-2",
      title: "核对移动端空态与窄屏间距",
      group: "design",
      by: "su",
    },
  },
  { delayMs: 11800, kind: "done", id: "l-1" },
];

export const TRIP_PEOPLE: LivePerson[] = [
  { id: "me", name: "我", initials: "我", hue: 250 },
  { id: "ning", name: "宁远", initials: "NY", hue: 165 },
  { id: "tang", name: "唐柏", initials: "TB", hue: 40 },
];

export const TRIP_GROUPS: LiveGroup[] = [
  { id: "gear", label: "装备", hue: 225 },
  { id: "food", label: "补给", hue: 145 },
];

export const TRIP_INITIAL_ITEMS: LiveItem[] = [
  { id: "t-1", title: "检查双人帐篷防风绳与地钉", group: "gear", by: "ning" },
  { id: "t-2", title: "充满两块 20000mAh 露营灯电源", group: "gear", by: "me" },
  { id: "t-3", title: "准备手冲咖啡豆与便携滤杯", group: "food", by: "tang" },
  { id: "t-4", title: "核对防潮垫与轻量化睡袋", group: "gear", by: "me", done: true },
  { id: "t-5", title: "购买冷链冰袋与瓶装饮用水", group: "food", by: "ning", done: true },
];
