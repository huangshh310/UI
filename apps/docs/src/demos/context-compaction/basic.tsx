"use client";

import { ContextCompaction, type ContextEntry, type ContextEntryApp } from "@matt-ui/ui";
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
import { useEffect, useState } from "react";

const apps: ContextEntryApp[] = [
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

const log: ContextEntry[] = [
  { id: "system", kind: "system", label: "System prompt", tokens: 3200 },
  { id: "tools", kind: "tools", label: "14 tools", tokens: 9800, apps },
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

const limit = 200_000;
const initial = { entries: log.slice(0, 7), next: 7, running: false };

// 固定系统与工具定义，保留最近两条消息。再次压缩时仍能追溯最初的记录。
const foldEntries = (entries: ContextEntry[], next: number) => {
  const batch = entries.slice(2, -2);
  const before = batch.reduce((sum, item) => sum + item.tokens, 0);
  const summary: ContextEntry = {
    id: `summary-${next}`,
    kind: "summary",
    label:
      next >= 15
        ? "Summary – cart rounding fixed, 48 tests passed"
        : next >= 10
          ? "Summary – traced rounding to discounts"
          : "Summary – investigating the one-cent difference",
    before,
    tokens: Math.min(3600, Math.ceil(before * 0.12)),
    replaces: batch.flatMap((item) => item.replaces ?? [item]),
  };
  return [...entries.slice(0, 2), summary, ...entries.slice(-2)];
};

export const ContextCompactionBasic = () => {
  const [run, setRun] = useState(initial);
  const { entries, next, running } = run;
  const used = entries.reduce((sum, entry) => sum + entry.tokens, 0);
  const compacting = running || used >= limit * 0.8;
  const canCompact = entries.length > (entries[2]?.kind === "summary" ? 5 : 4);

  useEffect(() => {
    const timer = window.setTimeout(
      () => {
        if (compacting) {
          setRun({ entries: foldEntries(entries, next), next, running: false });
        } else if (next < log.length) {
          setRun({ entries: [...entries, log[next]!], next: next + 1, running: false });
        } else {
          setRun(initial);
        }
      },
      compacting ? 1800 : next === log.length ? 12000 : 1450,
    );
    return () => window.clearTimeout(timer);
  }, [compacting, entries, next]);

  return (
    <div className="grid w-full min-w-0 max-w-[460px] place-items-center max-sm:-mx-4 max-sm:w-[calc(100%+2rem)] max-sm:shrink-0">
      <ContextCompaction
        title="Fix the cart total"
        model="Atlas Sonnet"
        entries={entries}
        limit={limit}
        compacting={compacting ? entries.slice(2, -2).map((entry) => entry.id) : undefined}
        compactDisabled={!canCompact}
        onCompact={() => setRun({ ...run, running: true })}
      />
    </div>
  );
};
