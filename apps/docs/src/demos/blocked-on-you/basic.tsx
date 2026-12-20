"use client";

import { BlockedOnYou, type BlockedSpan } from "@matt-ui/ui";
import { Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

const agents = [
  { id: "research", name: "调研助手" },
  { id: "code", name: "代码助手" },
  { id: "deploy", name: "部署助手" },
  { id: "support", name: "客服助手" },
];
const minute = 60_000;
function at(n: number) {
  return (540 + n) * minute;
}
function clock(t: number) {
  return `${Math.floor(t / minute / 60)}:${String(Math.floor(t / minute) % 60).padStart(2, "0")}`;
}
const tasks: BlockedSpan[] = [
  { id: "scan", agent: "research", kind: "work", title: "市场调研", start: at(0), end: at(38) },
  {
    id: "pick",
    agent: "research",
    kind: "wait",
    title: "选择资料",
    ask: "简报引用哪三份资料？共有八份候选资料。",
    start: at(38),
    end: at(61),
  },
  { id: "draft", agent: "research", kind: "work", title: "撰写简报", start: at(61), end: at(118) },
  { id: "checkout", agent: "code", kind: "work", title: "修复结算问题", start: at(4), end: at(70) },
  {
    id: "pr",
    agent: "code",
    kind: "wait",
    title: "合并 PR #482",
    ask: "结算页测试已通过，是否合并 PR #482？",
    start: at(70),
    end: at(79),
  },
  {
    id: "billing",
    agent: "code",
    kind: "work",
    title: "重构计费模块",
    start: at(79),
    end: at(148),
  },
  { id: "build", agent: "deploy", kind: "work", title: "构建 v2.4", start: at(18), end: at(45) },
  {
    id: "prod",
    agent: "deploy",
    kind: "wait",
    title: "批准生产部署",
    ask: "是否将 v2.4 发布到生产环境？",
    start: at(45),
    end: at(112),
  },
  {
    id: "publish",
    agent: "deploy",
    kind: "work",
    title: "部署 v2.4",
    start: at(112),
    end: at(127),
  },
  { id: "sort", agent: "support", kind: "work", title: "工单分类", start: at(0), end: at(24) },
  {
    id: "tickets",
    agent: "support",
    kind: "work",
    title: "回复 14 条工单",
    start: at(28),
    end: at(90),
  },
  {
    id: "refund",
    agent: "support",
    kind: "wait",
    title: "批准退款",
    ask: "是否为重复扣款的订单退回 240 元？",
    start: at(90),
    end: at(104),
  },
  { id: "inbox", agent: "support", kind: "work", title: "整理收件箱", start: at(104) },
];
const requests = [
  {
    id: "review",
    agent: "research",
    title: "审阅简报",
    ask: "简报已写好，请确认内容是否可以定稿。",
    start: 118,
    until: 141,
    next: "整理终稿",
  },
  {
    id: "rollback",
    agent: "deploy",
    title: "确认回滚方案",
    ask: "如果错误率升高，是否立即回滚到 v2.3？",
    start: 132,
    until: 158,
    next: "监控发布",
  },
  {
    id: "migrate",
    agent: "code",
    title: "批准数据迁移",
    ask: "计费模块已更新，是否执行数据迁移？",
    start: 148,
    until: 174,
    next: "迁移数据",
  },
];
type Answers = ReadonlyMap<string, number>;
function timeline(answers: Answers) {
  const spans = tasks.slice();
  for (const { id, agent, title, ask, start, until, next } of requests) {
    const end = answers.get(id) ?? at(until);
    spans.push(
      { id, agent, title, kind: "wait", ask, start: at(start), end },
      { id: `${id}-work`, agent, title: next, kind: "work", start: end },
    );
  }
  return spans;
}
const action =
  "inline-flex cursor-pointer items-center gap-1.5 rounded-md border-0 bg-card px-2.5 py-1.5 font-sans text-xs text-muted-foreground shadow-xs ring-1 ring-border outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring";
function useReplay() {
  const root = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(at(125));
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    function pause() {
      if (reduce.matches) setPaused(true);
    }
    pause();
    reduce.addEventListener("change", pause);
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(Boolean(entry?.isIntersecting)),
    );
    observer.observe(root.current!);
    return () => {
      observer.disconnect();
      reduce.removeEventListener("change", pause);
    };
  }, []);
  const ended = now >= at(180);
  useEffect(() => {
    if (paused || ended || !visible) return;
    const timer = window.setInterval(() => setNow((t) => Math.min(t + minute, at(180))), 1000);
    return () => window.clearInterval(timer);
  }, [paused, ended, visible]);
  return {
    root,
    now,
    ended,
    paused,
    toggle: () => setPaused((p) => !p),
    reset: () => {
      setNow(at(125));
      setPaused(false);
    },
  };
}
export default function BlockedOnYouBasic() {
  const { root, now, ended, paused, toggle, reset } = useReplay();
  const [answers, setAnswers] = useState<Answers>(() => new Map());
  const data = useMemo(() => ({ agents, spans: timeline(answers) }), [answers]);
  const Icon = paused ? Play : Pause;
  return (
    <div ref={root} className="mx-auto w-full max-w-[760px]">
      <BlockedOnYou
        data={data}
        now={now}
        from={at(0)}
        to={at(180)}
        formatTime={clock}
        onResolve={(span) => setAnswers((previous) => new Map(previous).set(span.id, now))}
      />
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {!ended && (
          <button type="button" className={action} onClick={toggle}>
            <Icon size={12} aria-hidden />
            {paused ? "继续回放" : "暂停回放"}
          </button>
        )}
        <button
          type="button"
          className={action}
          onClick={() => {
            setAnswers(new Map());
            reset();
          }}
        >
          <RotateCcw size={12} aria-hidden />
          重新播放
        </button>
      </div>
    </div>
  );
}
