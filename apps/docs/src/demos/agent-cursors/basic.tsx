"use client";

import {
  AgentCursors,
  acceptSuggestion,
  type AgentCursor,
  type DocComment,
  type DocSuggestion,
} from "@matt-ui/ui";
import { useEffect, useRef, useState } from "react";
import {
  CURSOR_AGENTS,
  CURSOR_TABS,
  INITIAL_CURSOR_PAGES,
  type CursorDemoPage,
  type CursorDemoTab,
} from "./data";

// 每个视图只播放一次，切走时暂停。时间只决定展示进度，不回写审阅结果。
const END_STEP = 50;

function useStep(tab: CursorDemoTab) {
  const editor = useRef<HTMLDivElement>(null);
  const [steps, setSteps] = useState({ doc: 0, sheet: 0 });
  const done = steps[tab] === END_STEP;
  useEffect(() => {
    if (done) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finish = () => setSteps({ doc: END_STEP, sheet: END_STEP });
    if (media.matches) {
      const frame = requestAnimationFrame(finish);
      return () => cancelAnimationFrame(frame);
    }
    let timer: number | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      window.clearInterval(timer);
      if (!entry?.isIntersecting) return;
      timer = window.setInterval(() => {
        setSteps((prev) => ({ ...prev, [tab]: Math.min(END_STEP, prev[tab] + 1) }));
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

function positions(tab: CursorDemoTab, step: number): Record<string, AgentCursor> {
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

function showComments({ comment, replies }: CursorDemoPage, step: number): DocComment[] {
  if (!comment || step <= 25) return [];
  const text = replies.length
    ? [comment.text, ...replies].join("\n")
    : comment.text.slice(0, step - 25);
  return [{ ...comment, text, open: step < END_STEP }];
}

function playback(tab: CursorDemoTab, page: CursorDemoPage, step: number) {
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

export default function AgentCursorsBasicDemo() {
  const [tab, setTab] = useState<CursorDemoTab>("doc");
  const [pages, setPages] = useState(INITIAL_CURSOR_PAGES);
  const [following, setFollowing] = useState<string | null>(null);
  const { step, editor } = useStep(tab);
  const page = pages[tab];
  const frame = playback(tab, page, step);
  const update = (patch: Partial<CursorDemoPage>) =>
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
      tabs={CURSOR_TABS}
      tab={tab}
      onTabChange={(id) => setTab(id === "sheet" ? "sheet" : "doc")}
      data={{
        agents: CURSOR_AGENTS,
        blocks: page.blocks,
        cursors: frame.cursors,
        suggestions: frame.suggestions,
        comments: frame.comments,
      }}
      following={following}
      onFollowingChange={setFollowing}
      onAccept={(item) => accept([item])}
      onAcceptAll={() => accept(frame.suggestions)}
      onReject={({ id }) => update({ suggestions: page.suggestions.filter((s) => s.id !== id) })}
      onReply={(_, text) => update({ replies: [...page.replies, `你：${text}`] })}
      onResolveComment={() => update({ comment: null })}
    />
  );
}
