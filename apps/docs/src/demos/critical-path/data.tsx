/**
 * CriticalPath 示例数据。正式组件不内置任何任务数据，这里的数据只服务于展示站示例。
 */
import Claude from "@lobehub/icons/es/Claude";
import Gemini from "@lobehub/icons/es/Gemini";
import OpenAI from "@lobehub/icons/es/OpenAI";
import type { CriticalLane, CriticalPathData, CriticalSpan } from "@matt-ui/motion";
import { SquareTerminal } from "lucide-react";
import Github from "@lobehub/icons/es/Github";
import Notion from "@lobehub/icons/es/Notion";
import { LinearLogo, SlackLogo } from "@/demos/agent-mailroom/logos";
import { ChromeLogo } from "@/demos/agent-loop/marks";

const planner = <Claude.Color size={14} />;
const research = <Gemini.Color size={14} />;
const runner = <OpenAI size={14} />;
const terminal = <SquareTerminal size={12} />;
const docs = <Notion size={12} />;
export const RELEASE_LANES: CriticalLane[] = [
  { id: "plan", name: "Planner", model: "Opus 5.5", logo: planner },
  { id: "research", name: "Researcher", model: "Gemini 3 Pro", logo: research },
  { id: "code", name: "Coder", model: "Sonnet 5", logo: planner },
  { id: "lint", name: "Linter", model: "GPT-5 nano", logo: runner },
  { id: "test", name: "Test Runner", model: "GPT-5 mini", logo: runner },
  { id: "write", name: "Writer", model: "GPT-5", logo: runner },
  { id: "translate", name: "Translator", model: "Gemini 3 Flash", logo: research },
  { id: "capture", name: "Screenshot Bot", model: "Haiku 5", logo: planner },
  { id: "review", name: "Reviewer", model: "Opus 5.5", logo: planner },
];

export const RELEASE_SPANS: CriticalSpan[] = [
  {
    id: "plan",
    lane: "plan",
    name: "plan",
    kind: "llm",
    start: 0,
    duration: 9200,
    detail: "Split the release into code, checks and documentation.",
  },
  {
    id: "issue",
    lane: "plan",
    name: "read issue",
    kind: "tool",
    start: 10000,
    duration: 4600,
    deps: ["plan"],
    logo: <LinearLogo />,
    detail: "ENG-2481 · Retries exceed the request budget",
  },
  {
    id: "search",
    lane: "research",
    name: "search_code",
    kind: "tool",
    start: 12200,
    duration: 11400,
    deps: ["plan"],
    logo: <Github size={12} />,
    detail: "Find retryBudget in the router package",
  },
  {
    id: "docs",
    lane: "research",
    name: "read docs",
    kind: "tool",
    start: 24200,
    duration: 5600,
    deps: ["plan"],
    logo: docs,
    detail: "Router guide · Retry policy",
  },
  {
    id: "fix",
    lane: "code",
    name: "write fix",
    kind: "llm",
    start: 26800,
    duration: 34500,
    deps: ["search", "issue"],
    detail: "Update the retry loop and budget accounting",
  },
  {
    id: "types",
    lane: "code",
    name: "update types",
    kind: "llm",
    start: 62000,
    duration: 6000,
    deps: ["fix"],
    detail: "Export RetryBudget from the public API",
  },
  {
    id: "lint",
    lane: "lint",
    name: "lint",
    kind: "tool",
    start: 64400,
    duration: 4200,
    deps: ["fix"],
    logo: terminal,
    detail: "pnpm lint",
  },
  {
    id: "format",
    lane: "lint",
    name: "format",
    kind: "tool",
    start: 69100,
    duration: 2800,
    deps: ["lint"],
    logo: terminal,
    detail: "pnpm format:check",
  },
  {
    id: "check",
    lane: "test",
    name: "type check",
    kind: "tool",
    start: 64500,
    duration: 6400,
    deps: ["fix"],
    logo: terminal,
    detail: "pnpm tsc --noEmit",
  },
  {
    id: "tests",
    lane: "test",
    name: "run tests",
    kind: "tool",
    start: 71400,
    duration: 24800,
    deps: ["fix"],
    logo: terminal,
    detail: "Router suite · 412 tests passed",
  },
  {
    id: "spec",
    lane: "write",
    name: "fetch spec",
    kind: "tool",
    start: 12200,
    duration: 6800,
    deps: ["plan"],
    logo: docs,
    detail: "v2.4 release checklist",
  },
  {
    id: "draft",
    lane: "write",
    name: "draft changelog",
    kind: "llm",
    start: 20000,
    duration: 28500,
    deps: ["spec", "issue"],
    detail: "Summarize the fixes in v2.4",
  },
  {
    id: "notes",
    lane: "write",
    name: "release notes",
    kind: "llm",
    start: 49300,
    duration: 9400,
    deps: ["draft"],
    detail: "Write the announcement for the blog",
  },
  {
    id: "translate",
    lane: "translate",
    name: "translate",
    kind: "llm",
    start: 51600,
    duration: 22000,
    deps: ["draft"],
    detail: "German, French and Japanese",
  },
  {
    id: "shots",
    lane: "capture",
    name: "screenshots",
    kind: "tool",
    start: 76600,
    duration: 21200,
    deps: ["translate", "fix"],
    logo: <ChromeLogo />,
    detail: "Capture the retry settings in each language",
  },
  {
    id: "review",
    lane: "review",
    name: "review",
    kind: "llm",
    start: 101000,
    duration: 18600,
    deps: ["tests", "format", "shots"],
    detail: "Check the diff, test results and translated screenshots",
  },
  {
    id: "merge",
    lane: "review",
    name: "merge PR",
    kind: "tool",
    start: 120100,
    duration: 3200,
    deps: ["review"],
    logo: <Github size={12} />,
    detail: "Merge pull request #1842",
  },
  {
    id: "post",
    lane: "review",
    name: "post release",
    logo: <SlackLogo />,
    kind: "tool",
    start: 124000,
    duration: 2100,
    deps: ["merge"],
    detail: "Announce v2.4 in the release channel",
  },
];

export const RELEASE_RUN: CriticalPathData = { lanes: RELEASE_LANES, spans: RELEASE_SPANS };

/** 模拟追踪后端返回的原始结构：字段命名与组件数据模型不同，由 adapter 负责转换 */
export interface TraceApiResponse {
  workers: { worker_id: string; display_name: string; model_name: string }[];
  steps: {
    step_id: string;
    worker_id: string;
    label: string;
    type: "llm" | "tool" | "agent";
    started_ms: number;
    elapsed_ms: number;
    waits_on: string[];
    status: "ok" | "error";
  }[];
}

export const TRACE_API_RESPONSE: TraceApiResponse = {
  workers: [
    { worker_id: "w-plan", display_name: "Planner", model_name: "Opus 5.5" },
    { worker_id: "w-code", display_name: "Coder", model_name: "Sonnet 5" },
    { worker_id: "w-test", display_name: "Tester", model_name: "GPT-5 mini" },
  ],
  steps: [
    {
      step_id: "s1",
      worker_id: "w-plan",
      label: "plan",
      type: "llm",
      started_ms: 0,
      elapsed_ms: 6000,
      waits_on: [],
      status: "ok",
    },
    {
      step_id: "s2",
      worker_id: "w-code",
      label: "patch",
      type: "llm",
      started_ms: 6000,
      elapsed_ms: 14000,
      waits_on: ["s1"],
      status: "ok",
    },
    {
      step_id: "s3",
      worker_id: "w-test",
      label: "fixtures",
      type: "tool",
      started_ms: 6000,
      elapsed_ms: 5000,
      waits_on: ["s1"],
      status: "error",
    },
    {
      step_id: "s4",
      worker_id: "w-test",
      label: "run tests",
      type: "tool",
      started_ms: 20000,
      elapsed_ms: 9000,
      waits_on: ["s2", "s3"],
      status: "ok",
    },
  ],
};

export const toCriticalPath = (response: TraceApiResponse): CriticalPathData => ({
  lanes: response.workers.map((worker) => ({
    id: worker.worker_id,
    name: worker.display_name,
    model: worker.model_name,
  })),
  spans: response.steps.map((step) => ({
    id: step.step_id,
    lane: step.worker_id,
    name: step.label,
    kind: step.type,
    start: step.started_ms,
    duration: step.elapsed_ms,
    deps: step.waits_on,
    failed: step.status === "error",
  })),
});
