"use client";

import Claude from "@lobehub/icons/es/Claude";
import Gemini from "@lobehub/icons/es/Gemini";
import OpenAI from "@lobehub/icons/es/OpenAI";
import { CriticalPath, type CriticalLane, type CriticalSpan } from "@matt-ui/motion";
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
const lanes: CriticalLane[] = [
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

const spans: CriticalSpan[] = [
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

export function CriticalPathBasic() {
  return (
    <CriticalPath
      lanes={lanes}
      spans={spans}
      title="Ship v2.4"
      hint="Try it: drag the end of translate to the left"
    />
  );
}
