"use client";

import { Claude, DeepSeek, Gemini, OpenAI } from "@lobehub/icons";
import type {
  AgentCursor,
  AgentCursorsData,
  CursorAgent,
  CursorTab,
  DocBlock,
  DocComment,
  DocSuggestion,
} from "@matt-ui/ui";

export const CURSOR_AGENTS: CursorAgent[] = [
  { id: "writer", name: "文案", avatar: <Claude.Color size={16} />, cost: 0.12 },
  { id: "design", name: "设计", avatar: <Gemini.Color size={16} />, cost: 0.08 },
  { id: "dev", name: "研发", avatar: <OpenAI size={16} />, cost: 0.16 },
  { id: "review", name: "评审", avatar: <DeepSeek.Color size={16} />, cost: 0.06 },
];

export const CURSOR_TABS: CursorTab[] = [
  { id: "doc", label: "文档" },
  { id: "sheet", label: "表格" },
];

export type CursorDemoTab = "doc" | "sheet";

export interface CursorDemoPage {
  blocks: DocBlock[];
  suggestions: DocSuggestion[];
  comment: DocComment | null;
  replies: string[];
}

const briefBlocks: DocBlock[] = [
  { id: "title", kind: "title", text: "旅行相册发布简报" },
  {
    id: "cover",
    kind: "image",
    src: "/demos/ai-image-reveal/coast.jpg",
    alt: "晨雾笼罩的峡湾，远山倒映在水面上",
    text: "封面预览 · 峡湾晨雾",
    width: 0.34,
    ratio: 1.5,
    float: "right",
  },
  {
    id: "intro",
    text: "下周五，旅行相册将向首批用户开放。选中一组照片，就能按拍摄时间生成一本旅行手记。",
  },
  { id: "share", text: "访客无需登录即可翻页。分享链接保留 7 天，原图仅相册主人可见。" },
  { id: "launch", kind: "heading", text: "灰度发布" },
  { id: "config", kind: "code", text: 'rollout("trip-book", { percent: 10 })' },
  { id: "check", kind: "heading", text: "上线前检查" },
  { id: "crop", kind: "item", text: "检查横屏和竖屏下的封面裁切。" },
  { id: "expire", kind: "item", text: "验证过期链接是否跳转到失效页。" },
  { id: "monitor", kind: "item", text: "接入首屏加载耗时和分享失败率告警。" },
];

const tones = { 已完成: "success", 进行中: "info", 待确认: "warning", 未开始: "neutral" } as const;

function taskRow(
  id: string,
  text: string,
  owner: string,
  date: string,
  status: keyof typeof tones,
): DocBlock[] {
  return [
    { id, text },
    { id: `${id}-owner`, text: owner },
    { id: `${id}-date`, text: date },
    { id: `${id}-status`, text: status, tone: tones[status] },
  ];
}

const scheduleBlocks: DocBlock[] = [
  { id: "title", kind: "title", text: "旅行相册发布排期" },
  { id: "goal", text: "6 月 18 日向 10% 的用户开放，观察一天后再决定是否全量发布。" },
  {
    id: "tasks",
    kind: "table",
    rows: [
      ["任务", "负责人", "截止日期", "状态"].map((text, i) => ({ id: `column-${i}`, text })),
      taskRow("copy", "发布文案", "林夏", "06/12", "待确认"),
      taskRow("art", "封面适配", "方舟", "06/13", "已完成"),
      taskRow("load", "压测", "陈默", "06/14", "进行中"),
      taskRow("expiry", "链接回收", "许晴", "06/15", "进行中"),
      taskRow("alerts", "异常告警", "陈默", "06/16", "未开始"),
      taskRow("switch", "灰度开关", "许晴", "06/17", "待确认"),
    ],
  },
];

export const INITIAL_CURSOR_PAGES: Record<CursorDemoTab, CursorDemoPage> = {
  doc: {
    blocks: briefBlocks,
    suggestions: [
      {
        id: "date",
        agent: "writer",
        block: "intro",
        at: 0,
        remove: 3,
        insert: "6 月 18 日",
        note: "写明日期，转发后也不会混淆。",
      },
      {
        id: "ttl",
        agent: "dev",
        block: "share",
        at: "访客无需登录即可翻页。分享链接保留 7 天".length,
        insert: "，到期自动失效",
        note: "说明链接到期后的行为。",
      },
    ],
    comment: {
      id: "scope",
      agent: "review",
      block: "launch",
      x: 0.84,
      text: "首批用户是随机抽取的吗？",
    },
    replies: [],
  },
  sheet: {
    blocks: scheduleBlocks,
    suggestions: [
      {
        id: "channel",
        agent: "writer",
        block: "copy",
        at: 0,
        remove: 4,
        insert: "应用商店文案",
        note: "区分商店文案和站内通知。",
      },
      {
        id: "target",
        agent: "dev",
        block: "load",
        at: 0,
        insert: "分享链接",
        note: "标出本轮压测的对象。",
      },
    ],
    comment: {
      id: "threshold",
      agent: "review",
      block: "goal",
      x: 0.86,
      text: "分享失败率低于多少才可以全量发布？",
    },
    replies: [],
  },
};

export const SAMPLE_CURSORS_DATA: AgentCursorsData = {
  agents: CURSOR_AGENTS.slice(0, 2),
  blocks: briefBlocks.slice(0, 4),
  cursors: {
    writer: { block: "intro", at: 4, doing: "核对日期" },
    design: { block: "cover", point: "center", doing: "检查裁切" },
  },
  suggestions: INITIAL_CURSOR_PAGES.doc.suggestions.slice(0, 1),
};

export interface CollabSessionResponse {
  docName: string;
  collaborators: { uid: string; nickname: string; usd: number }[];
  nodes: { key: string; type: DocBlock["kind"]; body: string }[];
  presence: Record<string, { nodeKey: string; offset: number; activity: string }>;
  proposals: {
    id: string;
    author: string;
    nodeKey: string;
    index: number;
    deleteCount?: number;
    text: string;
    rationale: string;
  }[];
}

export const COLLAB_SESSION_RESPONSE: CollabSessionResponse = {
  docName: "Release Brief · v2.4",
  collaborators: [
    { uid: "copy", nickname: "Copywriter", usd: 0.09 },
    { uid: "eng", nickname: "Engineer", usd: 0.14 },
  ],
  nodes: [
    { key: "h1", type: "title", body: "Travel Album Launch Brief" },
    {
      key: "p1",
      type: "paragraph",
      body: "Next Friday we will open early access to 10% of workspaces.",
    },
    {
      key: "p2",
      type: "paragraph",
      body: "Shared links remain accessible for 7 days without sign-in.",
    },
  ],
  presence: {
    copy: { nodeKey: "p1", offset: 0, activity: "Clarifying date" },
    eng: { nodeKey: "p2", offset: 38, activity: "Checking link TTL" },
  },
  proposals: [
    {
      id: "p-date",
      author: "copy",
      nodeKey: "p1",
      index: 0,
      deleteCount: 11,
      text: "On June 18",
      rationale: "Use an explicit calendar date instead of a relative weekday.",
    },
  ],
};

export const toAgentCursorsData = (res: CollabSessionResponse): AgentCursorsData => ({
  agents: res.collaborators.map((c) => ({ id: c.uid, name: c.nickname, cost: c.usd })),
  blocks: res.nodes.map((n) => ({ id: n.key, kind: n.type, text: n.body })),
  cursors: Object.fromEntries(
    Object.entries(res.presence).map(([uid, p]): [string, AgentCursor] => [
      uid,
      { block: p.nodeKey, at: p.offset, doing: p.activity },
    ]),
  ),
  suggestions: res.proposals.map((p) => ({
    id: p.id,
    agent: p.author,
    block: p.nodeKey,
    at: p.index,
    remove: p.deleteCount,
    insert: p.text,
    note: p.rationale,
  })),
});
