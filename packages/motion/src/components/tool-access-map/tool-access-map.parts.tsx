"use client";

import { cn } from "@matt-ui/utils";
import {
  Bell,
  Cloud,
  CreditCard,
  Database,
  FileText,
  GitBranch,
  Globe,
  Layers,
  MessageSquare,
  ShieldAlert,
  Terminal,
  Users,
  Wrench,
} from "lucide-react";
import { useId } from "react";
import { resolveAgentStatusLabel } from "./tool-access-map.model.js";
import type {
  AccessTool,
  AccessToolCall,
  AgentToolAccess,
  MapAgent,
  ToolAccessMapLabels,
} from "./tool-access-map.types.js";
import { tamToolBtn } from "./tool-access-map.variants.js";

const STATUS_TONE: Record<MapAgent["status"], string> = {
  queued: "bg-card text-muted-foreground ring-1 ring-border",
  running: "bg-card text-trail-strong ring-1 ring-trail-strong/40",
  waiting: "bg-card text-warning ring-1 ring-warning/45",
  done: "bg-card text-success ring-1 ring-success/45",
  failed: "bg-card text-destructive ring-1 ring-destructive/45",
};

function AgentPixelGlyph({ active = true }: { active?: boolean }) {
  const opacities = [0.35, 1, 0.35, 1, 0.25, 1, 0.35, 1, 0.35];
  return (
    <span aria-hidden="true" className="inline-grid size-3 shrink-0 grid-cols-3 gap-[1px]">
      {opacities.map((opacity, idx) => (
        <span
          className={cn("rounded-[0.5px]", active ? "bg-trail-strong" : "bg-muted-foreground")}
          key={idx}
          style={{ opacity }}
        />
      ))}
    </span>
  );
}

const TOOL_GLYPH_RULES: readonly { tokens: readonly string[]; Icon: typeof Wrench }[] = [
  { tokens: ["git"], Icon: GitBranch },
  { tokens: ["term", "shell", "bash", "cli"], Icon: Terminal },
  { tokens: ["stripe", "pay", "bill"], Icon: CreditCard },
  { tokens: ["web", "search", "browser"], Icon: Globe },
  { tokens: ["crm", "customer", "user"], Icon: Users },
  { tokens: ["slack", "chat", "msg"], Icon: MessageSquare },
  { tokens: ["linear", "issue", "jira"], Icon: Layers },
  { tokens: ["sql", "postgres", "db", "database"], Icon: Database },
  { tokens: ["pager", "alert"], Icon: Bell },
  { tokens: ["notion", "doc"], Icon: FileText },
  { tokens: ["sentry", "sec"], Icon: ShieldAlert },
  { tokens: ["aws", "cloud", "deploy"], Icon: Cloud },
];

function ToolBrandGlyph({ tool, allowed }: { tool: AccessTool; allowed: boolean }) {
  const key = `${tool.id} ${tool.name}`.toLowerCase();
  const matched = TOOL_GLYPH_RULES.find((r) => r.tokens.some((t) => key.includes(t)));
  const Icon = matched?.Icon ?? Wrench;
  return (
    <Icon
      aria-hidden="true"
      className={cn("size-3.5 shrink-0", allowed ? "text-trail-strong" : "text-muted-foreground")}
    />
  );
}

export function AgentTabs(props: {
  agents: readonly MapAgent[];
  activeId: string;
  legendLabel: string;
  onChange: (id: string) => void;
}) {
  const name = useId();
  return (
    <fieldset
      data-slot="tool-access-map-tabs"
      className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0"
    >
      <legend className="sr-only">{props.legendLabel}</legend>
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
            <AgentPixelGlyph active={active} />
            <span>{a.name}</span>
          </label>
        );
      })}
    </fieldset>
  );
}

function resolveToolSubtitle(
  allowed: boolean,
  labels: ToolAccessMapLabels,
  formatValue: (ms: number) => string,
  last?: AccessToolCall,
): string {
  if (!allowed) return labels.toolUnauthorized;
  if (!last) return labels.toolUncalled;
  if (last.status === "failed") return labels.toolFailed;
  if (last.status === "running") return labels.toolRunning;
  return labels.toolDuration(formatValue(last.durationMs ?? 0));
}

export function ToolNodeButton(props: {
  tool: AccessTool;
  access?: AgentToolAccess;
  labels: ToolAccessMapLabels;
  formatValue: (ms: number) => string;
  onOpen: () => void;
}) {
  const { tool, access, labels, formatValue, onOpen } = props;
  const allowed = Boolean(access);
  const calls = access?.calls ?? [];
  const last = calls.at(-1);

  return (
    <button
      type="button"
      data-slot="tool-access-map-tool"
      data-tam-tool={tool.id}
      data-tam-called={calls.length > 0 ? "true" : "false"}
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
          <ToolBrandGlyph allowed={allowed} tool={tool} />
          <span className="truncate">{tool.name}</span>
        </span>
        {calls.length > 0 && (
          <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
            {labels.callCountBadge(calls.length)}
          </span>
        )}
      </span>
      <span
        className={cn(
          "truncate text-[11px]",
          last?.status === "failed" ? "font-medium text-destructive" : "text-muted-foreground",
        )}
      >
        {resolveToolSubtitle(allowed, labels, formatValue, last)}
      </span>
    </button>
  );
}

function RunningSpinner() {
  return (
    <svg
      aria-hidden="true"
      width="10"
      height="10"
      viewBox="0 0 12 12"
      className="animate-spin motion-reduce:animate-none"
    >
      <circle
        cx="6"
        cy="6"
        r="4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        opacity="0.25"
      />
      <path
        d="M6 1.5A4.5 4.5 0 0 1 10.5 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CenterAgentCard({
  agent,
  labels,
}: {
  agent: MapAgent;
  labels: ToolAccessMapLabels;
}) {
  return (
    <div
      data-slot="tool-access-map-agent"
      data-tam-center="true"
      className="relative z-[2] flex flex-col gap-2 rounded-2xl bg-card p-3.5 ring-1 ring-border shadow-sm"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <AgentPixelGlyph active />
          <div className="min-w-0">
            <p className="m-0 truncate text-sm font-semibold text-card-foreground">{agent.name}</p>
            {agent.model && <p className="m-0 text-[11px] text-muted-foreground">{agent.model}</p>}
          </div>
        </div>
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-medium",
            STATUS_TONE[agent.status],
          )}
        >
          {agent.status === "running" && <RunningSpinner />}
          <span>{resolveAgentStatusLabel(agent.status, labels)}</span>
        </span>
      </div>
      {agent.task && <p className="m-0 text-xs leading-5 text-muted-foreground">{agent.task}</p>}
    </div>
  );
}
