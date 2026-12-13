"use client";

import { cn } from "@matt-ui/utils";
import { useRef } from "react";
import { DecidedList } from "./approval-gates.decided.js";
import { GateStackView } from "./approval-gates.stack.js";
import { useGateStack } from "./approval-gates.state.js";
import { GateSummary } from "./approval-gates.summary.js";
import type { ApprovalGatesProps } from "./approval-gates.types.js";
import { approvalGatesVariants, gateMotion } from "./approval-gates.variants.js";

function runText(open: number, live: boolean, steps: number) {
  if (open) return `暂停 – ${steps} 步等待 ${open} 个审批`;
  return live ? "运行中" : "已完成";
}
export function ApprovalGates(input: ApprovalGatesProps) {
  const { task, live = false, title = "审批", className } = input;
  const root = useRef<HTMLDivElement | null>(null);
  const stack = useGateStack(input, root);
  const steps = stack.open.reduce((sum, gate) => sum + (gate.holds?.length ?? 0), 0);
  return (
    <div ref={root} data-slot="approval-gates" className={cn(approvalGatesVariants, className)}>
      <style>{gateMotion}</style>
      <GateSummary
        title={title}
        task={task}
        waiting={stack.open.length}
        decided={stack.decided.length}
        total={stack.merged.length}
        run={runText(stack.open.length, live, steps)}
        live={live}
      />
      <GateStackView stack={stack} live={live} />
      <DecidedList gates={stack.decided} open={stack.expanded} onToggle={stack.toggle} />
      <output aria-live="polite" className="sr-only">
        {stack.announce}
      </output>
    </div>
  );
}
