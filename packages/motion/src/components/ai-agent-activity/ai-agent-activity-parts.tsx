"use client";

/**
 * AiAgentActivity 内部状态图标、明细抽屉与页头控制子部件。
 */
import { cn } from "@matt-ui/utils";
import { AlertCircle, Check, ChevronDown, Pause } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type {
  AiAgentActivityDetails,
  AiAgentActivityItemData,
  AiAgentActivityStatus,
} from "./ai-agent-activity.types.js";
import {
  ACTIVITY_COLLAPSE_TRANSITION,
  ACTIVITY_FOCUS_RING,
  ACTIVITY_TYPE_LABELS,
} from "./ai-agent-activity.variants.js";

export const ActivityHeaderTitle = ({
  title,
  collapsible,
  collapsed,
  onToggle,
}: {
  title: string;
  collapsible: boolean;
  collapsed: boolean;
  onToggle: () => void;
}) => {
  if (!collapsible) {
    return (
      <span className="truncate text-[13px] font-semibold tracking-tight text-foreground">
        {title}
      </span>
    );
  }
  return (
    <button
      type="button"
      aria-expanded={!collapsed}
      onClick={onToggle}
      className={cn(
        "inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-solid border-transparent bg-transparent px-1 py-0.5 font-sans text-[13px] font-semibold tracking-tight text-foreground transition-colors hover:bg-secondary/75 dark:hover:bg-white/[0.06]",
        ACTIVITY_FOCUS_RING,
      )}
    >
      <ChevronDown
        aria-hidden="true"
        className={cn(
          "size-3.5 text-muted-foreground transition-transform duration-(--ui-duration-fast)",
          collapsed && "-rotate-90",
        )}
      />
      <span className="truncate">{title}</span>
    </button>
  );
};

export const ActivityHeaderProgressLine = ({ visible, pct }: { visible: boolean; pct: number }) => {
  if (!visible || pct <= 0) return null;
  return (
    <span
      aria-hidden="true"
      style={{ width: `${pct}%` }}
      className="pointer-events-none absolute bottom-0 left-0 h-[1.5px] bg-foreground/45 transition-[width] duration-(--ui-duration-normal) dark:bg-white/40"
    />
  );
};

export const ActivityHeaderStatus = ({
  isRunning,
  completedCount,
  total,
}: {
  isRunning: boolean;
  completedCount: number;
  total: number;
}) => (
  <span className="inline-flex items-center gap-1.5 rounded-full bg-muted/75 px-2 py-0.5 text-[11px] text-muted-foreground dark:bg-white/[0.07]">
    {isRunning ? (
      <>
        <span className="relative inline-flex size-1.5">
          <span
            aria-hidden="true"
            className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500/60 motion-reduce:hidden"
          />
          <span
            aria-hidden="true"
            className="relative inline-flex size-1.5 rounded-full bg-emerald-500"
          />
        </span>
        <span className="font-medium text-foreground">运行中</span>
      </>
    ) : (
      <span className="font-mono tabular-nums">
        已完成 {completedCount} / {total}
      </span>
    )}
  </span>
);

export const ActivityStatusGlyph = ({ status }: { status: AiAgentActivityStatus }) => {
  if (status === "running") {
    return (
      <span aria-hidden="true" className="relative inline-flex size-2 items-center justify-center">
        <span className="absolute size-3 animate-ping rounded-full bg-foreground/25 motion-reduce:hidden" />
        <span className="relative size-1.5 rounded-full bg-foreground" />
      </span>
    );
  }
  if (status === "error") {
    return <AlertCircle aria-hidden="true" className="size-3 text-destructive" />;
  }
  if (status === "cancelled") {
    return <Pause aria-hidden="true" className="size-2.5 text-muted-foreground" />;
  }
  if (status === "success") {
    return <Check aria-hidden="true" className="size-3 stroke-[2.5]" />;
  }
  return <span aria-hidden="true" className="size-1.5 rounded-full bg-muted-foreground/45" />;
};

export const ActivityHeaderControls = ({
  onExpandAll,
  onCollapseAll,
}: {
  onExpandAll: () => void;
  onCollapseAll: () => void;
}) => (
  <div className="inline-flex shrink-0 items-center rounded-lg border border-solid border-border/80 bg-background/80 p-0.5 text-[11px] dark:border-white/10 dark:bg-white/[0.04]">
    <button
      type="button"
      onClick={onExpandAll}
      className={cn(
        "cursor-pointer rounded-md border-0 bg-transparent px-2 py-0.5 font-sans text-[11px] text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
        ACTIVITY_FOCUS_RING,
      )}
    >
      全部展开
    </button>
    <button
      type="button"
      onClick={onCollapseAll}
      className={cn(
        "cursor-pointer rounded-md border-0 bg-transparent px-2 py-0.5 font-sans text-[11px] text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
        ACTIVITY_FOCUS_RING,
      )}
    >
      全部收起
    </button>
  </div>
);

const formatPayload = (value: string | Record<string, unknown>) =>
  typeof value === "string" ? value : JSON.stringify(value, null, 2);

const PayloadBlock = ({
  label,
  body,
  mono = false,
}: {
  label: string;
  body: string;
  mono?: boolean;
}) => (
  <div className="overflow-hidden rounded-xl border border-solid border-border/80 bg-muted/30 dark:border-white/10 dark:bg-white/[0.03]">
    <div className="border-b border-solid border-border/70 bg-muted/45 px-3 py-1 font-mono text-[10.5px] font-medium text-muted-foreground dark:border-white/[0.08] dark:bg-white/[0.03]">
      {label}
    </div>
    <pre
      className={cn(
        "m-0 overflow-x-auto px-3 py-2 text-xs leading-relaxed text-foreground select-text",
        mono ? "font-mono text-[11.5px]" : "font-sans whitespace-pre-wrap",
      )}
    >
      <code>{body}</code>
    </pre>
  </div>
);

const MetadataChips = ({ metadata }: { metadata?: Record<string, string | number | boolean> }) => {
  const entries = metadata ? Object.entries(metadata) : [];
  if (entries.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5 pt-0.5">
      {entries.map(([k, v]) => (
        <span
          key={k}
          className="inline-flex items-center gap-1 rounded-full border border-solid border-border/75 bg-background px-2.5 py-0.5 font-mono text-[10.5px] text-muted-foreground dark:border-white/10 dark:bg-white/[0.05]"
        >
          <span>{k}</span>
          <span className="font-medium text-foreground">{String(v)}</span>
        </span>
      ))}
    </div>
  );
};

const DrawerBody = ({
  details,
  metadata,
}: {
  details?: AiAgentActivityDetails;
  metadata?: Record<string, string | number | boolean>;
}) => (
  <div className="flex flex-col gap-2 pt-1.5">
    {details?.input && <PayloadBlock label="调用参数" body={formatPayload(details.input)} mono />}
    {details?.codeSnippet && (
      <PayloadBlock label={details.language || "代码片段"} body={details.codeSnippet} mono />
    )}
    {details?.output && <PayloadBlock label="返回结果" body={formatPayload(details.output)} />}
    <MetadataChips metadata={metadata} />
  </div>
);

export const ActivityDetailsDrawer = ({
  open,
  details,
  metadata,
  reduced,
}: {
  open: boolean;
  details?: AiAgentActivityDetails;
  metadata?: Record<string, string | number | boolean>;
  reduced: boolean | null;
}) => (
  <AnimatePresence initial={false}>
    {open && (details || metadata) && (
      <motion.div
        initial={reduced ? false : { opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: "auto" }}
        exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
        transition={reduced ? { duration: 0 } : ACTIVITY_COLLAPSE_TRANSITION}
        className="mt-1.5 overflow-hidden"
      >
        <DrawerBody details={details} metadata={metadata} />
      </motion.div>
    )}
  </AnimatePresence>
);

interface ActivityItemTitleRowProps {
  activity: AiAgentActivityItemData;
  hasDetails: boolean;
  expanded: boolean;
  showTypeBadge: boolean;
}

export const ActivityItemTitleRow = ({
  activity,
  hasDetails,
  expanded,
  showTypeBadge,
}: ActivityItemTitleRowProps) => (
  <>
    <div className="flex w-full items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2">
        <span
          className={cn(
            "truncate text-[13px] tracking-tight",
            activity.status === "running"
              ? "font-semibold text-foreground"
              : "font-medium text-foreground/90",
          )}
        >
          {activity.title}
        </span>
        {showTypeBadge && (
          <span className="shrink-0 rounded bg-secondary/90 px-1.5 py-0.5 font-mono text-[10.5px] text-muted-foreground dark:bg-white/[0.08]">
            {ACTIVITY_TYPE_LABELS[activity.type]}
          </span>
        )}
      </div>
      <span className="flex shrink-0 items-center gap-1.5 font-mono text-[11px] text-muted-foreground tabular-nums">
        {activity.duration && <span>{activity.duration}</span>}
        {hasDetails ? (
          <ChevronDown
            aria-hidden="true"
            className={cn(
              "size-3.5 text-muted-foreground transition-transform duration-(--ui-duration-fast)",
              expanded && "rotate-180",
            )}
          />
        ) : (
          <span aria-hidden="true" className="inline-block size-3.5 shrink-0" />
        )}
      </span>
    </div>
    {activity.description && (
      <p className="m-0 mt-0.5 text-xs leading-relaxed text-muted-foreground">
        {activity.description}
      </p>
    )}
  </>
);
