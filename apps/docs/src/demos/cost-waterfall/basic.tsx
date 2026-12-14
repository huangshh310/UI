"use client";

import { CostWaterfall, type CostStep } from "@matt-ui/ui";
import { Asterisk, FileText, Globe, Search, Diamond } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const writerIcon = <Asterisk aria-hidden size={14} strokeWidth={3} className="text-conflict" />;
const researchIcon = <Diamond aria-hidden size={11} className="fill-current text-trail" />;
const searchIcon = <Search aria-hidden size={12} className="text-context-tool" />;
const webIcon = <Globe aria-hidden size={12} className="text-trail" />;

const research: CostStep[] = [
  {
    id: "prices",
    name: "web_search",
    kind: "tool",
    status: "done",
    detail: "API pricing",
    icon: searchIcon,
    cost: 0.01,
    duration: 1300,
    input: "Model API pricing per million tokens",
    output: "Found 10 pricing pages and 2 changelogs.",
  },
  {
    id: "cache",
    name: "web_search",
    kind: "tool",
    status: "done",
    detail: "cache discounts",
    icon: searchIcon,
    cost: 0.01,
    duration: 1100,
    input: "Cached input rates and minimum eligible prefix",
    output: "Found 5 cache policies.",
  },
  {
    id: "pages",
    name: "fetch_pages",
    kind: "tool",
    status: "done",
    detail: "9 pages",
    icon: webIcon,
    duration: 2100,
    input: "Read the selected rate cards and policies.",
    output: "Parsed 9 sources. All prices use USD.",
  },
  {
    id: "sources",
    name: "Summarize sources",
    kind: "llm",
    status: "done",
    model: "Nova Flash",
    icon: researchIcon,
    duration: 3600,
    cost: 0.014,
    tokensIn: 38360,
    tokensOut: 1280,
    input: "Normalize text generation, caching and batch rates.",
    output: "Rate card ready. Cached input and generated output have distinct rates.",
  },
];

const review: CostStep[] = [
  {
    id: "facts",
    name: "Check facts",
    kind: "llm",
    status: "done",
    model: "Atlas Mini",
    icon: writerIcon,
    duration: 2000,
    cost: 0.031,
    tokensIn: 26000,
    tokensOut: 700,
    input: "Compare the draft with the source table.",
    output: "All rates match. Flag the cache lifetime in the examples.",
  },
  {
    id: "links",
    name: "check_links",
    kind: "tool",
    status: "failed",
    detail: "31 links",
    icon: webIcon,
    duration: 1100,
    input: "Validate the links in the footnotes.",
    error: "One source timed out. The remaining 30 links are reachable.",
  },
];

const run: CostStep[] = [
  {
    id: "plan",
    name: "Plan the report",
    kind: "llm",
    status: "done",
    model: "Atlas Pro",
    icon: writerIcon,
    tokensIn: 4120,
    tokensOut: 960,
    cost: 0.044,
    duration: 3000,
    input: "Compare the cost of running a document assistant across five model APIs.",
    output:
      "1. Collect rate cards\n2. Estimate a typical run\n3. Check rates and sources\n4. Publish the comparison",
  },
  {
    id: "research",
    name: "Researcher",
    kind: "agent",
    status: "done",
    model: "Nova Flash",
    icon: researchIcon,
    duration: 8500,
    children: research,
    input: "Collect public rates and normalize their units.",
    output: "Prepared a table for five providers using nine sources.",
  },
  {
    id: "write",
    name: "Write the report",
    kind: "llm",
    status: "done",
    model: "Atlas Pro",
    icon: writerIcon,
    tokensIn: 21800,
    tokensOut: 5600,
    cost: 0.251,
    duration: 7500,
    input:
      "Explain the price difference between a first request and a follow-up with a cached document. Include a worked example.",
    output:
      "The first request pays for the entire document. A follow-up can reuse the prefix, so most of its cost comes from the answer.",
  },
  {
    id: "review",
    name: "Reviewer",
    kind: "agent",
    status: "done",
    model: "Atlas Mini",
    icon: writerIcon,
    duration: 3300,
    children: review,
    input: "Verify model rates, calculations and references.",
    output: "One link timed out. Cite the archived source and add cache lifetimes.",
  },
  {
    id: "apply",
    name: "Apply review",
    kind: "llm",
    status: "done",
    model: "Atlas Plus",
    icon: writerIcon,
    duration: 2800,
    cost: 0.1,
    tokensIn: 24500,
    tokensOut: 1860,
    input: "Resolve the review notes and use the archived citation.",
    output: "Updated the cache examples and replaced the unavailable link.",
  },
  {
    id: "save",
    name: "Save report",
    kind: "tool",
    status: "done",
    detail: "Reports",
    icon: <FileText aria-hidden size={12} />,
    duration: 875,
    input: "reports/model-pricing.md",
    output: "Saved the report with 31 references.",
  },
];

// 回放时间与计费用的实际耗时分开，子任务在所属阶段内依次出现。
const stages = [0, 1400, 5200, 8100, 9600, 10700, 11200];
const finish = stages[stages.length - 1]!;
const highlights = [11800, 14000, 14400, 16800, 17600];
function currentChildren(children: CostStep[], remaining: number) {
  const nested: CostStep[] = [];
  for (const child of children) {
    const length = child.duration ?? 0;
    if (remaining < length) {
      nested.push(currentStep(child, remaining / length));
      break;
    }
    nested.push(child);
    remaining -= length;
  }
  return nested;
}
const currentStep = (step: CostStep, progress: number): CostStep => {
  const { children, duration, cost, tokensOut } = step;
  const elapsed = Math.round((duration ?? 0) * progress);
  return {
    ...step,
    status: "running",
    duration: elapsed,
    tokensOut: tokensOut && Math.round(tokensOut * progress),
    cost: cost && cost * (step.tokensIn ? 0.45 + 0.55 * progress : progress),
    output: undefined,
    error: undefined,
    children: children && currentChildren(children, elapsed),
  };
};

function visibleSteps(elapsed: number) {
  if (elapsed >= finish) return run;
  const index = stages.findIndex((start) => start > elapsed) - 1;
  const start = stages[index]!;
  const progress = (elapsed - start) / (stages[index + 1]! - start);
  return [...run.slice(0, index), currentStep(run[index]!, progress)];
}

function useRunReplay() {
  const root = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [manual, setManual] = useState(false);
  const ended = elapsed >= finish;
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const reduce = () => {
      if (motion.matches) {
        setManual(true);
        setElapsed(finish);
      }
    };
    reduce();
    motion.addEventListener("change", reduce);
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(Boolean(entry?.isIntersecting)),
    );
    observer.observe(root.current!);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", reduce);
    };
  }, []);
  useEffect(() => {
    if (!visible || (ended && manual)) return;
    const next = ended ? highlights.find((time) => time > elapsed)! : elapsed + 200;
    const timer = window.setTimeout(() => setElapsed(next === 17600 ? 0 : next), next - elapsed);
    return () => window.clearTimeout(timer);
  }, [elapsed, ended, manual, visible]);
  return { root, elapsed, ended, stop: () => setManual(true) };
}

export const CostWaterfallBasic = () => {
  const { root, elapsed, ended, stop } = useRunReplay();
  const [mode, setMode] = useState<"cost" | "tokens">();
  const [collapsed, setCollapsed] = useState<string[]>();
  const [openId, setOpenId] = useState<string | null>();
  const folded = collapsed ?? (elapsed >= 5800 ? ["research"] : []);
  function takeOver() {
    stop();
    setCollapsed(folded);
  }
  return (
    <div
      ref={root}
      className="flex min-h-[510px] w-full min-w-0 max-w-[756px] items-center max-sm:-mx-5 max-sm:w-[calc(100%+2.5rem)] max-sm:shrink-0"
    >
      <CostWaterfall
        task="Report on model API pricing"
        onPointerEnter={stop}
        onFocusCapture={takeOver}
        onPointerDownCapture={takeOver}
        steps={visibleSteps(elapsed)}
        status={ended ? "done" : "running"}
        mode={mode ?? (elapsed >= 14400 && elapsed < 16800 ? "tokens" : "cost")}
        onModeChange={setMode}
        collapsed={folded}
        onCollapsedChange={setCollapsed}
        openId={
          openId === undefined ? (elapsed >= 11800 && elapsed < 14000 ? "write" : null) : openId
        }
        onOpenChange={setOpenId}
      />
    </div>
  );
};
