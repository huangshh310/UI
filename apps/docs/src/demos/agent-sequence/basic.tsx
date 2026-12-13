"use client";

import { AgentSequence, type SeqMessage, type SeqParticipant } from "@matt-ui/ui";
import { Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { GithubMark, VercelMark } from "../agent-ledger/brand-marks";

const participants: SeqParticipant[] = [
  { id: "you", name: "你", kind: "person", description: "提交故障报告，确认修复结果并合并代码。" },
  {
    id: "lead",
    name: "协调员",
    model: "Claude Opus",
    description: "拆分修复步骤，分配排查和编码任务。",
  },
  {
    id: "research",
    name: "研究员",
    model: "Claude Sonnet",
    description: "搜索仓库，定位异常发生的位置。",
  },
  {
    id: "coder",
    name: "开发者",
    model: "GPT-5",
    description: "修复代码，运行测试并创建合并请求。",
  },
  {
    id: "github",
    name: "GitHub",
    kind: "tool",
    logo: <GithubMark />,
    description: "搜索仓库中的符号和代码片段。",
  },
  {
    id: "vercel",
    name: "Vercel",
    kind: "tool",
    logo: <VercelMark />,
    description: "构建分支并生成可访问的预览环境。",
  },
];
const steps: SeqMessage[] = [
  {
    id: "ask",
    from: "you",
    to: "lead",
    label: "修复结账页崩溃",
    at: 0,
    detail: "购物车清空后进入结账页，页面崩溃。请定位原因并提交修复。",
  },
  {
    id: "plan",
    from: "lead",
    to: "lead",
    label: "计划：排查、修复、预览",
    at: 2000,
    detail: "1. 定位崩溃原因\n2. 准备修复分支\n3. 更新代码并验证预览",
  },
  {
    id: "find",
    from: "lead",
    to: "research",
    label: "定位原因",
    frame: "par",
    at: 3000,
    detail: "追踪购物车清空时结账金额的计算过程。",
  },
  {
    id: "branch",
    from: "lead",
    to: "coder",
    label: "创建修复分支",
    frame: "par",
    at: 3000,
    detail: "从主分支创建 fix/empty-cart。",
  },
  {
    id: "search",
    from: "research",
    to: "github",
    label: 'search_code("emptyCart")',
    frame: "par",
    at: 5000,
    detail: '{ "query": "emptyCart", "path": "src/" }',
  },
  {
    id: "matches",
    from: "github",
    to: "research",
    label: "3 处匹配",
    kind: "reply",
    replyTo: "search",
    frame: "par",
    at: 6000,
    detail: "cart.ts:42\ncheckout.ts:18\ncart.test.ts:14",
  },
  {
    id: "ready",
    from: "coder",
    to: "lead",
    label: "fix/empty-cart 已就绪",
    kind: "reply",
    replyTo: "branch",
    frame: "par",
    at: 8000,
    detail: "修复分支已创建，工作区干净。",
  },
  {
    id: "cause",
    from: "research",
    to: "lead",
    label: "cart.ts:42 金额为空",
    kind: "reply",
    replyTo: "find",
    frame: "par",
    at: 11000,
    detail: "空购物车的 total 为 null，渲染金额时调用了 total.toFixed(2)。",
  },
  {
    id: "fix",
    from: "lead",
    to: "coder",
    label: "处理空购物车",
    at: 12000,
    detail: "为空购物车返回金额 0，补充回归测试并生成预览。",
  },
  {
    id: "deploy",
    from: "coder",
    to: "vercel",
    label: "deploy_preview()",
    frame: "retry",
    at: 31000,
    detail: '{ "branch": "fix/empty-cart" }',
  },
  {
    id: "error",
    from: "vercel",
    to: "coder",
    label: "构建失败",
    kind: "reply",
    status: "failed",
    replyTo: "deploy",
    frame: "retry",
    at: 49000,
    detail: "cart.test.ts:14\n预期值为 0，实际为 undefined。",
  },
  {
    id: "retry",
    from: "coder",
    to: "vercel",
    label: "deploy_preview()",
    frame: "retry",
    at: 52000,
    detail: "已修复空值分支，重新构建 fix/empty-cart。",
  },
  {
    id: "preview",
    from: "vercel",
    to: "coder",
    label: "预览已就绪",
    kind: "reply",
    replyTo: "retry",
    frame: "retry",
    at: 68000,
    detail: "42 项测试通过，预览环境部署成功。",
  },
  {
    id: "pr",
    from: "coder",
    to: "lead",
    label: "已创建 PR #482",
    kind: "reply",
    replyTo: "fix",
    at: 70000,
    detail: "空购物车现在显示 0.00，新增的回归测试已通过。",
  },
  {
    id: "done",
    from: "lead",
    to: "you",
    label: "修复完成，可合并 PR #482",
    kind: "reply",
    replyTo: "ask",
    at: 72000,
    detail: "已在预览环境验证清空购物车后仍可进入结账页。",
  },
];
const delays = [600, 900, 800, 350, 800, 800, 900, 900, 900, 900, 1000, 900, 1000, 900, 900];
const frames = steps.map((_, i) => steps.slice(0, i + 1));

function usePlayback() {
  const root = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [count, setCount] = useState(0);
  const done = count === steps.length;
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      if (media.matches) setCount(steps.length);
    };
    update();
    media.addEventListener("change", update);
    const observer = new IntersectionObserver(([entry]) => setVisible(!!entry?.isIntersecting));
    observer.observe(root.current!);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", update);
    };
  }, []);
  useEffect(() => {
    if (!visible || paused || done) return;
    const timer = setTimeout(() => setCount(count + 1), delays[count]);
    return () => clearTimeout(timer);
  }, [count, done, paused, visible]);
  function toggle() {
    if (done) {
      setCount(0);
      setPaused(false);
    } else setPaused(!paused);
  }
  return { root, done, paused, count, toggle };
}

export function AgentSequenceBasic() {
  const { root, done, paused, count, toggle } = usePlayback();
  const Icon = done ? RotateCcw : paused ? Play : Pause;
  return (
    <div ref={root} className="mx-auto w-full max-w-[760px]">
      <div className="min-h-[700px]">
        <AgentSequence
          title="修复结账页崩溃"
          participants={participants}
          messages={frames[count - 1] ?? []}
          running={!done && !paused}
        />
      </div>
      <div className="mt-2 flex justify-center">
        <button
          type="button"
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs text-muted-foreground shadow-xs outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
          onClick={toggle}
        >
          <Icon size={13} aria-hidden />
          {done ? "重新播放" : paused ? "继续播放" : "暂停播放"}
        </button>
      </div>
    </div>
  );
}
