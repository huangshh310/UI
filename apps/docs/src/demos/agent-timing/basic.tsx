"use client";

import {
  AgentTiming,
  type TimingParticipant,
  type TimingSegment,
  type TimingHandoff,
} from "@matt-ui/ui";
import { Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const participants: TimingParticipant[] = [
  { id: "you", name: "你", kind: "person" },
  { id: "lead", name: "协调员" },
  { id: "code", name: "开发" },
  { id: "test", name: "测试" },
  { id: "review", name: "审查" },
  { id: "docs", name: "文档" },
];
const segments: TimingSegment[] = [
  { who: "lead", state: "thinking", start: 0.6, end: 4, label: "规划修复" },
  { who: "lead", state: "tool", start: 4, end: 8, label: "search_code" },
  { who: "lead", state: "thinking", start: 9, end: 10.5, label: "拆分任务" },
  { who: "code", state: "thinking", start: 9, end: 11.5, label: "阅读购物车逻辑" },
  { who: "code", state: "tool", start: 11.5, end: 15, label: "read_file" },
  { who: "code", state: "thinking", start: 15, end: 17, label: "定位舍入误差" },
  { who: "code", state: "tool", start: 17, end: 22.5, label: "edit_file" },
  { who: "test", state: "tool", start: 23.5, end: 29, label: "run_tests" },
  { who: "review", state: "thinking", start: 25, end: 26.5, label: "阅读变更" },
  { who: "review", state: "tool", start: 26.5, end: 29.5, label: "review_diff" },
  { who: "test", state: "thinking", start: 29, end: 30, label: "核对结果" },
  { who: "review", state: "thinking", start: 29.5, end: 31.2, label: "整理审查意见" },
  { who: "lead", state: "thinking", start: 30.5, end: 33, label: "核对修改" },
  { who: "lead", state: "waiting", start: 33.5, end: 39.5, label: "批准修复？" },
  { who: "lead", state: "tool", start: 40, end: 45, label: "open_pull_request" },
  { who: "docs", state: "thinking", start: 40.5, end: 41.5, label: "阅读变更" },
  { who: "docs", state: "tool", start: 41.5, end: 45, label: "update_changelog" },
];
const handoffs: TimingHandoff[] = [
  { from: "you", to: "lead", at: 0.2, label: "修复购物车总价错误" },
  { from: "lead", to: "code", at: 8.6, label: "修复 cart.ts 的舍入逻辑" },
  { from: "code", to: "test", at: 23, label: "运行购物车测试" },
  { from: "code", to: "review", at: 24.6, label: "审查舍入逻辑" },
  { from: "test", to: "lead", at: 30.2, label: "48 项测试全部通过" },
  { from: "review", to: "lead", at: 31.5, label: "审查通过，附一项建议" },
  { from: "lead", to: "you", at: 33.2, label: "是否批准修复？" },
  { from: "you", to: "lead", at: 39.6, label: "已批准" },
  { from: "lead", to: "docs", at: 40.2, label: "补充更新日志" },
];
const duration = 46;
function useTimingReplay() {
  const root = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false),
    [paused, setPaused] = useState(false),
    [now, setNow] = useState(0);
  const ended = now >= duration;
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    function reduce() {
      if (motion.matches) setNow(duration);
    }
    reduce();
    motion.addEventListener("change", reduce);
    const observer = new IntersectionObserver(([e]) => setVisible(Boolean(e?.isIntersecting)));
    observer.observe(root.current!);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", reduce);
    };
  }, []);
  useEffect(() => {
    if (!visible || paused || ended) return;
    let last = performance.now();
    const timer = window.setInterval(() => {
      const time = performance.now();
      const delta = (time - last) / 500;
      last = time;
      setNow((n) => Math.min(duration, n + delta));
    }, 50);
    return () => window.clearInterval(timer);
  }, [visible, paused, ended]);
  return {
    root,
    now,
    ended,
    paused,
    replay: () => {
      setNow(0);
      setPaused(false);
    },
    toggle: () => setPaused((p) => !p),
  };
}
export function AgentTimingBasic() {
  const { root, now, ended, paused, toggle, replay } = useTimingReplay();
  const Icon = paused ? Play : Pause;
  const action =
    "inline-flex cursor-pointer items-center gap-1.5 rounded-md border-0 bg-card px-2.5 py-1.5 font-sans text-xs text-muted-foreground shadow-xs ring-1 ring-border outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring";
  return (
    <div ref={root} className="mx-auto w-full max-w-[720px]">
      <AgentTiming
        title="修复购物车总价"
        participants={participants}
        segments={segments}
        handoffs={handoffs}
        now={ended ? undefined : now}
        duration={duration}
      />
      <div className="mt-4 flex justify-center gap-2">
        {!ended && (
          <button type="button" onClick={toggle} className={action}>
            <Icon aria-hidden size={12} />
            {paused ? "继续回放" : "暂停回放"}
          </button>
        )}
        <button type="button" onClick={replay} className={action}>
          <RotateCcw aria-hidden size={12} />
          重新播放
        </button>
      </div>
    </div>
  );
}
