"use client";

import { Claude, DeepSeek, Gemini, OpenAI } from "@lobehub/icons";
import {
  AgentCursors,
  acceptSuggestion,
  type AgentCursor,
  type DocBlock,
  type DocComment,
  type DocSuggestion,
} from "@matt-ui/ui";
import { useEffect, useRef, useState } from "react";

const agents = [
  { id: "writer", name: "文案", avatar: <Claude.Color size={16} />, cost: 0.12 },
  { id: "design", name: "设计", avatar: <Gemini.Color size={16} />, cost: 0.08 },
  { id: "dev", name: "研发", avatar: <OpenAI size={16} />, cost: 0.16 },
  { id: "review", name: "评审", avatar: <DeepSeek.Color size={16} />, cost: 0.06 },
];
const tabs = [
  { id: "doc", label: "文档" },
  { id: "sheet", label: "表格" },
];
type Tab = "doc" | "sheet";
interface Page {
  blocks: DocBlock[];
  suggestions: DocSuggestion[];
  comment: DocComment | null;
  replies: string[];
}

const brief: DocBlock[] = [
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
function task(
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

const schedule: DocBlock[] = [
  { id: "title", kind: "title", text: "旅行相册发布排期" },
  { id: "goal", text: "6 月 18 日向 10% 的用户开放，观察一天后再决定是否全量发布。" },
  {
    id: "tasks",
    kind: "table",
    rows: [
      ["任务", "负责人", "截止日期", "状态"].map((text, i) => ({ id: `column-${i}`, text })),
      task("copy", "发布文案", "林夏", "06/12", "待确认"),
      task("art", "封面适配", "方舟", "06/13", "已完成"),
      task("load", "压测", "陈默", "06/14", "进行中"),
      task("expiry", "链接回收", "许晴", "06/15", "进行中"),
      task("alerts", "异常告警", "陈默", "06/16", "未开始"),
      task("switch", "灰度开关", "许晴", "06/17", "待确认"),
    ],
  },
];

const initial: Record<Tab, Page> = {
  doc: {
    blocks: brief,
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
    blocks: schedule,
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

// 每个视图只播放一次，切走时暂停。时间只决定展示进度，不回写审阅结果。
const end = 50;
function useStep(tab: Tab) {
  const editor = useRef<HTMLDivElement>(null);
  const [steps, setSteps] = useState({ doc: 0, sheet: 0 });
  const done = steps[tab] === end;
  useEffect(() => {
    if (done) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finish = () => setSteps({ doc: end, sheet: end });
    if (media.matches) {
      const frame = requestAnimationFrame(finish);
      return () => cancelAnimationFrame(frame);
    }
    let timer: number | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      window.clearInterval(timer);
      if (!entry?.isIntersecting) return;
      timer = window.setInterval(() => {
        setSteps((prev) => ({ ...prev, [tab]: Math.min(end, prev[tab] + 1) }));
      }, 200);
    });
    observer.observe(editor.current!);
    media.addEventListener("change", finish);
    return () => {
      window.clearInterval(timer);
      observer.disconnect();
      media.removeEventListener("change", finish);
    };
  }, [tab, done]);
  return { editor, step: steps[tab] };
}

function positions(tab: Tab, step: number): Record<string, AgentCursor> {
  const doc = tab === "doc";
  return {
    writer: { block: "title", at: step < 15 ? 8 : 3, doing: "校对标题" },
    design: doc
      ? { block: "cover", point: step < 9 ? "top-left" : "center", doing: "检查裁切" }
      : { block: step < 9 ? "art" : "art-owner", doing: "核对封面" },
    dev: { block: doc ? "config" : "expiry-date", at: 4, doing: "检查配置" },
    review: { block: doc ? "expire" : "switch", doing: "核对清单" },
  };
}

function showComments({ comment, replies }: Page, step: number): DocComment[] {
  if (!comment || step <= 25) return [];
  const text = replies.length
    ? [comment.text, ...replies].join("\n")
    : comment.text.slice(0, step - 25);
  return [{ ...comment, text, open: step < end }];
}

function playback(tab: Tab, page: Page, step: number) {
  const cursors = positions(tab, step);
  const comments = showComments(page, step);
  if (comments[0]?.open) {
    cursors.review = { block: comments[0].block, select: 4, doing: "添加评论" };
  }
  const suggestions: DocSuggestion[] = [];
  for (const s of page.suggestions) {
    const count = step - (s.agent === "writer" ? 4 : 15);
    const target = { block: s.block, at: s.at };
    if (count < -3) continue;
    if (count <= 0) {
      cursors[s.agent] = { ...target, select: s.remove, doing: "核对原文" };
      continue;
    }
    const insert = (s.insert ?? "").slice(0, count);
    suggestions.push({ ...s, insert });
    if (count <= insert.length) {
      cursors[s.agent] = { ...target, in: s.id, at: count, typing: true, doing: "撰写建议" };
    }
  }
  return { cursors, suggestions, comments };
}

export const AgentCursorsBasic = () => {
  const [tab, setTab] = useState<Tab>("doc");
  const [pages, setPages] = useState(initial);
  const [following, setFollowing] = useState<string | null>(null);
  const { step, editor } = useStep(tab);
  const page = pages[tab];
  const frame = playback(tab, page, step);
  const update = (patch: Partial<Page>) =>
    setPages((prev) => ({ ...prev, [tab]: { ...prev[tab], ...patch } }));

  // 输入中也按完整提案接受，避免把半句话写进正文。
  const accept = (items: DocSuggestion[]) => {
    let { blocks, suggestions } = page;
    for (const item of items) {
      ({ blocks, suggestions } = acceptSuggestion(blocks, suggestions, item.id));
    }
    update({ blocks, suggestions });
  };

  return (
    <AgentCursors
      ref={editor}
      className="w-full min-w-0 max-w-[700px]"
      height={580}
      title="拾光相册 2.0"
      tabs={tabs}
      tab={tab}
      onTabChange={(id) => setTab(id === "sheet" ? "sheet" : "doc")}
      agents={agents}
      blocks={page.blocks}
      {...frame}
      following={following}
      onFollowingChange={setFollowing}
      onAccept={(item) => accept([item])}
      onAcceptAll={() => accept(frame.suggestions)}
      onReject={({ id }) => update({ suggestions: page.suggestions.filter((s) => s.id !== id) })}
      onReply={(_, text) => update({ replies: [...page.replies, `你：${text}`] })}
      onResolveComment={() => update({ comment: null })}
    />
  );
};
