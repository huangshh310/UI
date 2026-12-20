"use client";

import { cn } from "@matt-ui/utils";
import { Bot, Wrench } from "lucide-react";
import { useId } from "react";
import type {
  AccessTool,
  AccessToolCall,
  AgentToolAccess,
  MapAgent,
} from "./tool-access-map.types.js";
import { tamToolBtn } from "./tool-access-map.variants.js";

const STATUS_META: Record<MapAgent["status"], { label: string; tone: string }> = {
  queued: { label: "排队中", tone: "bg-card text-muted-foreground ring-1 ring-border" },
  running: { label: "运行中", tone: "bg-card text-trail-strong ring-1 ring-trail-strong/40" },
  waiting: { label: "待人工确认", tone: "bg-card text-warning ring-1 ring-warning/45" },
  done: { label: "已完成", tone: "bg-card text-success ring-1 ring-success/45" },
  failed: { label: "失败", tone: "bg-card text-destructive ring-1 ring-destructive/45" },
};

export function AgentTabs(props: {
  agents: readonly MapAgent[];
  activeId: string;
  onChange: (id: string) => void;
}) {
  const name = useId();
  return (
    <fieldset className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0">
      <legend className="sr-only">选择智能体</legend>
      {props.agents.map((a) => {
        const active = a.id === props.activeId;
        return (
          <label
            key={a.id}
            className={cn(
              "relative inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors group-data-[surface=classic]/tam:rounded-full",
              active
                ? "bg-card text-card-foreground ring-1 ring-border shadow-2xs"
                : "bg-muted/50 text-card-foreground/80 hover:text-card-foreground",
            )}
          >
            <input
              type="radio"
              name={name}
              value={a.id}
              checked={active}
              onChange={() => props.onChange(a.id)}
              className="absolute inset-0 m-0 cursor-pointer opacity-0"
            />
            <Bot size={12} aria-hidden="true" />
            <span>{a.name}</span>
          </label>
        );
      })}
    </fieldset>
  );
}

function resolveToolSubtitle(allowed: boolean, last?: AccessToolCall): string {
  if (!allowed) return "无权限";
  if (!last) return "尚未调用";
  if (last.status === "failed") return "最近调用失败";
  if (last.status === "running") return "正在调用…";
  return `最近耗时 ${last.durationMs ?? 0}ms`;
}

export function ToolNodeButton(props: {
  tool: AccessTool;
  access?: AgentToolAccess;
  onOpen: () => void;
}) {
  const { tool, access, onOpen } = props;
  const allowed = Boolean(access);
  const calls = access?.calls ?? [];
  const last = calls.at(-1);

  return (
    <button
      type="button"
      disabled={!allowed}
      onClick={onOpen}
      className={cn(
        tamToolBtn,
        allowed
          ? "cursor-pointer hover:ring-trail-strong/60"
          : "cursor-not-allowed bg-muted/40 opacity-55 shadow-none",
      )}
    >
      <span className="flex items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-1.5 font-semibold text-card-foreground">
          <Wrench
            size={12}
            aria-hidden="true"
            className={cn(allowed ? "text-trail-strong" : "text-muted-foreground")}
          />
          <span className="truncate">{tool.name}</span>
        </span>
        {calls.length > 0 && (
          <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
            {calls.length}×
          </span>
        )}
      </span>
      <span
        className={cn(
          "truncate text-[11px]",
          last?.status === "failed" ? "font-medium text-destructive" : "text-muted-foreground",
        )}
      >
        {resolveToolSubtitle(allowed, last)}
      </span>
    </button>
  );
}

export function CenterAgentCard({ agent }: { agent: MapAgent }) {
  const meta = STATUS_META[agent.status];
  return (
    <div className="flex flex-col gap-2 rounded-2xl bg-card p-3.5 ring-1 ring-trail-strong/35 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="m-0 truncate text-sm font-semibold text-card-foreground">{agent.name}</p>
          {agent.model && <p className="m-0 text-[11px] text-muted-foreground">{agent.model}</p>}
        </div>
        <span
          className={cn("shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-medium", meta.tone)}
        >
          {meta.label}
        </span>
      </div>
      {agent.task && <p className="m-0 text-xs leading-5 text-muted-foreground">{agent.task}</p>}
    </div>
  );
}
