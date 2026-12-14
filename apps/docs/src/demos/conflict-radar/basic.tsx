"use client";

/**
 * 示例：三个智能体各自在分支上写代码，编辑随时间出现；重叠行标为冲突并连线，
 * 点击冲突行在下方比较一句话方案，全部选定且智能体完成后 Merge 点亮。
 */
import { ConflictRadar } from "@matt-ui/ui";
import type { RadarAgent, RadarEdit, RadarFile } from "@matt-ui/ui";
import { useEffect, useState } from "react";

interface StepEdit extends RadarEdit {
  /** 第几个阶段出现 */
  at: number;
  /** 第几个阶段停笔（含） */
  until: number;
}

const EDITS: Record<string, StepEdit[]> = {
  "src/checkout/payment.ts": [
    {
      agentId: "checkout",
      lines: [40, 68],
      summary: "Waits for the charge to settle before the receipt renders",
      at: 0,
      until: 3,
    },
    {
      agentId: "payments",
      lines: [52, 80],
      summary: "Confirms the intent once with an idempotency key",
      at: 1,
      until: 4,
    },
    {
      agentId: "retries",
      lines: [44, 58],
      summary: "Wraps the charge in three retries with backoff",
      at: 2,
      until: 5,
    },
  ],
  "src/checkout/receipt.tsx": [{ agentId: "checkout", lines: [12, 30], at: 0, until: 3 }],
  "tests/checkout.spec.ts": [
    {
      agentId: "checkout",
      lines: [20, 44],
      summary: "Waits for the payment before it looks for the receipt",
      at: 1,
      until: 3,
    },
    {
      agentId: "retries",
      lines: [30, 52],
      summary: "Adds a case where the first two charges fail",
      at: 2,
      until: 5,
    },
  ],
  "src/lib/payments.ts": [{ agentId: "payments", lines: [1, 120], at: 0, until: 4 }],
  "src/lib/retry.ts": [{ agentId: "retries", lines: [1, 48], at: 0, until: 5 }],
  "package.json": [{ agentId: "payments", lines: [18, 18], at: 2, until: 4 }],
};

const DONE_AT: Record<string, number> = { checkout: 3, payments: 4, retries: 5 };

const buildAgents = (step: number): RadarAgent[] => [
  {
    id: "checkout",
    name: "Checkout",
    model: "Atlas 5",
    branch: "fix/flaky-checkout",
    status: step >= DONE_AT.checkout! ? "done" : "running",
  },
  {
    id: "payments",
    name: "Payments v2",
    model: "Nova 2",
    branch: "chore/payments-v2",
    status: step >= DONE_AT.payments! ? "done" : "running",
  },
  {
    id: "retries",
    name: "Retries",
    model: "Pulse 4",
    branch: "fix/retry-backoff",
    status: step >= DONE_AT.retries! ? "done" : "running",
  },
];

const buildFiles = (step: number): RadarFile[] =>
  Object.entries(EDITS).map(([path, edits]) => ({
    path,
    edits: edits
      .filter((e) => e.at <= step)
      .map(({ at: _at, until, ...edit }) => ({ ...edit, active: step < until })),
  }));

export default function ConflictRadarBasicDemo() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (step >= 5) return;
    const timer = window.setTimeout(() => setStep((s) => s + 1), 2500);
    return () => window.clearTimeout(timer);
  }, [step]);

  return (
    <div className="grid w-full min-w-0 max-w-[560px] place-items-center max-sm:-mx-4 max-sm:w-[calc(100%+2rem)] max-sm:shrink-0">
      <ConflictRadar agents={buildAgents(step)} files={buildFiles(step)} />
    </div>
  );
}
