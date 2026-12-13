import { cn } from "@matt-ui/utils";
import { Check, Flag, UserRound, Wrench } from "lucide-react";
import { useState } from "react";
import { caseEntries, type CaseRun, type CaseNode } from "./case-model.run.js";
import type { CaseFile, CaseTask } from "./case-model.types.js";
import { caseInset } from "./case-model.variants.js";

function CaseFace({ task }: { task: CaseTask }) {
  const [failed, setFailed] = useState(false);
  const url =
    task.photo && URL.canParse(task.photo, "https://localhost")
      ? new URL(task.photo, "https://localhost")
      : null;
  if (failed || !url || !["http:", "https:"].includes(url.protocol)) return <UserRound size={16} />;
  return (
    <img
      src={task.photo}
      alt=""
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="size-full object-cover"
    />
  );
}
function CasePixels({ task, active }: { task: CaseTask; active: boolean }) {
  let pattern = 0;
  for (const c of task.agentId ?? task.by) pattern = (pattern * 31 + c.charCodeAt(0)) & 511;
  return (
    <svg
      viewBox="0 0 16 16"
      className="size-4"
      fill="currentColor"
      style={{ color: task.color ?? "var(--case-blue)" }}
      data-slot={active ? "case-active" : "case-mark"}
    >
      {Array.from({ length: 9 }, (_, i) => (
        <rect
          key={i}
          x={1 + (i % 3) * 5}
          y={1 + Math.floor(i / 3) * 5}
          width="3.5"
          height="3.5"
          rx=".5"
          opacity={active || (pattern | 69) & (1 << i) ? 1 : 0.16}
        />
      ))}
    </svg>
  );
}
export function CaseIdentity({ node, state }: { node: CaseNode; state: string }) {
  const active = state === "进行中";
  return (
    <span className="flex min-w-0 items-center gap-2.5 text-left">
      <span
        aria-hidden
        className={cn(
          "grid size-7 shrink-0 place-items-center overflow-hidden rounded-lg [&>svg]:max-h-5 [&>svg]:max-w-5",
          "bg-card shadow-xs ring-1 ring-border",
        )}
      >
        {"kind" in node ? (
          node.kind === "person" ? (
            <CaseFace task={node} />
          ) : node.kind === "agent" ? (
            <CasePixels task={node} active={active} />
          ) : (
            (node.logo ?? <Wrench size={16} />)
          )
        ) : state === "已达成" ? (
          <Check size={15} />
        ) : (
          <Flag size={14} />
        )}
      </span>
      <span className="grid min-w-0 text-[13px] leading-4">
        <bdi className="truncate font-medium">{node.label}</bdi>
        <bdi className="truncate text-xs leading-4 text-muted-foreground">
          {"kind" in node ? node.by : "里程碑"}
        </bdi>
      </span>
    </span>
  );
}
export function CaseBadge({ state }: { state: string }) {
  const done = state === "已完成" || state === "已达成";
  return (
    <span
      className={cn(
        "inline-flex h-5 shrink-0 items-center gap-1 rounded-sm px-1.5 text-[11px] leading-5 font-medium",
        done
          ? "bg-success/10 text-success"
          : state === "进行中"
            ? "bg-(--case-blue)/10 text-[color:oklch(from_var(--ui-info,var(--primary))_0.46_0.14_245)] dark:text-(--case-blue)"
            : state === "待审批"
              ? "bg-warning/10 text-warning"
              : "bg-foreground/5 text-muted-foreground",
      )}
    >
      {done && <Check size={11} aria-hidden />}
      {state}
    </span>
  );
}
export const caseSeconds = (time: number) => `${Math.max(0, Math.round(time / 1000))} 秒`;
export function CaseCounter({ task, file, run }: { task: CaseTask; file: CaseFile; run: CaseRun }) {
  const start = run.started.get(task.id);
  if (start !== undefined) return <>{caseSeconds((run.done.get(task.id) ?? run.now) - start)}</>;
  if (task.optional && !run.planned.has(task.id)) return <>未计划</>;
  const ids = caseEntries(task, file, run),
    total = ids.length;
  const count = ids.filter((id) => run.done.has(id)).length;
  return (
    <>
      {total > 1 && (
        <svg className="size-3.5 -rotate-90" viewBox="0 0 14 14" fill="none" strokeWidth="1.5">
          <circle cx="7" cy="7" r="5.5" stroke="currentColor" opacity=".15" />
          <circle
            cx="7"
            cy="7"
            r="5.5"
            pathLength={total}
            strokeDasharray={`${count} ${total}`}
            className="stroke-(--case-blue)"
          />
        </svg>
      )}
      {count}/{total}
    </>
  );
}
interface CaseCardProps {
  node: CaseNode;
  state: string;
  run: CaseRun;
  file: CaseFile;
}
export function CaseCard({ node, state, run, file }: CaseCardProps) {
  if (!("kind" in node))
    return (
      <span className="flex items-center gap-2 px-2 text-xs font-medium">
        <span
          className={cn(
            "grid size-5 place-items-center rounded-full",
            state === "已达成" ? "bg-success/10 text-success" : "bg-muted text-muted-foreground",
          )}
        >
          {state === "已达成" ? <Check size={13} /> : <Flag size={11} />}
        </span>
        <bdi className="truncate">{node.label}</bdi>
      </span>
    );
  return (
    <>
      {(state === "进行中" || state === "待审批") && (
        <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl">
          <span
            data-slot="case-wave"
            className="absolute inset-0 bg-linear-to-r from-transparent via-(--case-blue)/15 to-transparent"
          />
        </span>
      )}
      <span className="relative flex h-9 items-center px-1.5">
        <CaseIdentity node={node} state={state} />
      </span>
      <span
        className={cn(
          caseInset,
          "relative mt-[6px] flex h-[30px] items-center justify-between rounded-lg px-1 ring-1 ring-border ring-inset",
        )}
      >
        <CaseBadge state={state} />
        <span className="flex items-center gap-1 pr-1 text-[11px] text-muted-foreground">
          <CaseCounter task={node} run={run} file={file} />
        </span>
      </span>
      {node.optional && <span className="sr-only">可选任务</span>}
    </>
  );
}
