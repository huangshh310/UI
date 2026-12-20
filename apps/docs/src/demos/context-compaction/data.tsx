import type { ContextCompactionData, ContextEntry, ContextEntryApp } from "@matt-ui/ui";
import {
  BookOpen,
  Boxes,
  Braces,
  CodeXml,
  Database,
  FlaskConical,
  Folder,
  GitBranch,
  Globe,
  Layers,
  ListChecks,
  MessageSquare,
  PenTool,
  SquareTerminal,
} from "lucide-react";

export const COMPACTION_APPS: ContextEntryApp[] = [
  { name: "Repositories", icon: <GitBranch /> },
  { name: "Issues", icon: <Layers className="text-info" /> },
  { name: "Deployments", icon: <Boxes /> },
  { name: "Terminal", icon: <SquareTerminal /> },
  { name: "File system", icon: <Folder /> },
  { name: "Code search", icon: <CodeXml /> },
  { name: "Test runner", icon: <FlaskConical /> },
  { name: "Browser", icon: <Globe /> },
  { name: "Database", icon: <Database /> },
  { name: "Payments", icon: <Braces className="text-info" /> },
  { name: "Team chat", icon: <MessageSquare className="text-kept" /> },
  { name: "Tasks", icon: <ListChecks /> },
  { name: "Design", icon: <PenTool /> },
  { name: "Docs search", icon: <BookOpen /> },
];

export const COMPACTION_LOG: ContextEntry[] = [
  { id: "system", kind: "system", label: "System prompt", tokens: 3200 },
  { id: "tools", kind: "tools", label: "14 tools", tokens: 9800, apps: COMPACTION_APPS },
  {
    id: "question",
    kind: "user",
    label: "The cart is off by a cent. Can you fix it?",
    tokens: 400,
  },
  { id: "plan", kind: "assistant", label: "Checking how discounts affect the total", tokens: 600 },
  { id: "search", kind: "tool", label: "search_code · cart total", tokens: 6200 },
  { id: "cart", kind: "file", label: "src/cart/cart.ts", tokens: 18400 },
  { id: "read", kind: "tool", label: "read_file · pricing.ts", tokens: 14100 },
  {
    id: "round",
    kind: "assistant",
    label: "Each item rounds before the discount is applied",
    tokens: 1200,
  },
  { id: "tests", kind: "file", label: "src/cart/cart.test.ts", tokens: 22600 },
  { id: "fail", kind: "tool", label: "run_tests · 2 of 48 failed", tokens: 26300 },
  { id: "debug", kind: "assistant", label: "Both failures involve a discount code", tokens: 900 },
  { id: "patch", kind: "tool", label: "apply_patch · pricing.ts", tokens: 9600 },
  { id: "pricing", kind: "file", label: "src/cart/pricing.ts", tokens: 18800 },
  { id: "passed", kind: "tool", label: "run_tests · 48 tests passed", tokens: 27400 },
  {
    id: "fixed",
    kind: "assistant",
    label: "Fixed. The cart now rounds once at checkout.",
    tokens: 1100,
  },
  { id: "next", kind: "user", label: "Can you check the tax line too?", tokens: 300 },
  { id: "check", kind: "assistant", label: "Checking the tax calculation now", tokens: 700 },
  { id: "tax", kind: "file", label: "src/cart/tax.ts", tokens: 11200 },
];

export const COMPACTION_LIMIT = 200_000;

export const SNAPSHOT_COMPACTION_DATA: ContextCompactionData = {
  limit: COMPACTION_LIMIT,
  model: "Atlas Sonnet",
  entries: COMPACTION_LOG.slice(0, 7),
};

export interface SessionTraceResponse {
  model: string;
  maxTokens: number;
  records: {
    recordId: string;
    role: ContextEntry["kind"];
    summary: string;
    tokenCount: number;
  }[];
}

export const SESSION_TRACE_RESPONSE: SessionTraceResponse = {
  model: "Atlas Pro",
  maxTokens: 128_000,
  records: [
    { recordId: "r1", role: "system", summary: "系统提示与输出规范", tokenCount: 2800 },
    { recordId: "r2", role: "user", summary: "帮我排查定时任务重复触发的原因", tokenCount: 600 },
    { recordId: "r3", role: "file", summary: "src/scheduler/cron-runner.ts", tokenCount: 16400 },
    { recordId: "r4", role: "tool", summary: "run_tests · 12 passed", tokenCount: 18200 },
    { recordId: "r5", role: "assistant", summary: "已定位分布式锁续期竞争条件", tokenCount: 1400 },
  ],
};

export const toContextCompactionData = (res: SessionTraceResponse): ContextCompactionData => ({
  limit: res.maxTokens,
  model: res.model,
  entries: res.records.map((r) => ({
    id: r.recordId,
    kind: r.role,
    label: r.summary,
    tokens: r.tokenCount,
  })),
});
