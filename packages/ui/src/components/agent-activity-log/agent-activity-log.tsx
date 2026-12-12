"use client";

import { cn } from "@matt-ui/utils";
import { useId, useLayoutEffect, useMemo, useRef, type CSSProperties } from "react";
import { ActivityRail, activityLanes } from "./agent-activity-log.rail.js";
import { ActivityRow } from "./agent-activity-log.row.js";
import type { AgentActivityLogProps } from "./agent-activity-log.types.js";
import { ACTIVITY_STYLES, agentActivityLogVariants } from "./agent-activity-log.variants.js";

const clock = new Intl.DateTimeFormat("zh-CN", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const useFollowLog = () => {
  const viewport = useRef<HTMLElement>(null);
  const following = useRef(true);
  useLayoutEffect(() => {
    const el = viewport.current;
    const content = el?.firstElementChild;
    if (!el || !content) return;
    const refresh = () => {
      const distance = el.scrollHeight - el.clientHeight - el.scrollTop;
      el.toggleAttribute("data-above", el.scrollTop > 1);
      el.toggleAttribute("data-below", distance > 1);
      following.current = distance <= 12;
    };
    const follow = () => {
      if (following.current) el.scrollTop = el.scrollHeight;
      refresh();
    };
    follow();
    el.addEventListener("scroll", refresh, { passive: true });
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(follow);
    observer?.observe(content);
    observer?.observe(el);
    return () => {
      observer?.disconnect();
      el.removeEventListener("scroll", refresh);
    };
  }, []);
  return viewport;
};

const ActivityList = ({
  entries,
  agents,
  onAnswer,
  formatTime = clock.format,
}: AgentActivityLogProps) => {
  const listRef = useRef<HTMLOListElement>(null);
  const layout = useMemo(() => activityLanes(entries), [entries]);
  const byId = useMemo(() => new Map(agents?.map((agent) => [agent.id, agent])), [agents]);
  const slots = layout.width + 1;
  return (
    <div
      className="relative"
      style={{ "--activity-step": `min(14px, ${24 / slots}cqi)` } as CSSProperties}
    >
      <ol
        ref={listRef}
        className="relative z-10 m-0 list-none p-0"
        style={{ paddingLeft: `calc(${slots} * var(--activity-step))` }}
      >
        {entries.map((entry, index) => (
          <ActivityRow
            key={entry.id}
            entry={entry}
            agent={entry.agent ? byId.get(entry.agent) : undefined}
            group={entries[index - 1]?.group === entry.group ? undefined : entry.group}
            indent={slots - (layout.lanes[index] ?? 0)}
            formatTime={formatTime}
            onAnswer={onAnswer}
          />
        ))}
      </ol>
      <ActivityRail listRef={listRef} layout={layout} />
    </div>
  );
};

const ActivityHeader = ({
  title,
  task,
  entries,
}: Pick<AgentActivityLogProps, "title" | "task" | "entries">) => {
  const working = entries.some((entry) => entry.status === "running" && entry.kind !== "error");
  return (
    <div className="flex min-w-0 items-center gap-2 border-b border-solid border-border px-4 py-3.5 text-[13px]">
      <span className="truncate font-semibold text-foreground">{title}</span>
      {task && (
        <span className="hidden min-w-0 truncate text-muted-foreground @sm:block">{task}</span>
      )}
      <output
        aria-live="polite"
        className="ml-auto inline-flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground tabular-nums"
      >
        {working ? (
          <>
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-info motion-safe:animate-pulse"
            />
            运行中
          </>
        ) : (
          `${entries.length} 条记录`
        )}
      </output>
    </div>
  );
};

export const AgentActivityLog = ({
  entries,
  agents,
  onAnswer,
  title = "活动日志",
  task,
  formatTime,
  empty = "暂无活动",
  className,
  ...props
}: AgentActivityLogProps) => {
  const viewport = useFollowLog();
  const instance = useId();
  return (
    <div
      data-slot="agent-activity-log"
      className={cn(agentActivityLogVariants, className)}
      {...props}
    >
      <ActivityHeader title={title} task={task} entries={entries} />
      <section
        ref={viewport}
        aria-label={`${task ? `${title} · ${task}` : title} ${instance}`}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        data-slot="activity-viewport"
        className="max-h-[27.5rem] overflow-x-hidden overflow-y-auto overscroll-contain outline-none [scrollbar-width:thin]"
      >
        <div className="pt-0.5 pr-4 pb-4 pl-5">
          {entries.length ? (
            <ActivityList
              entries={entries}
              agents={agents}
              formatTime={formatTime}
              onAnswer={onAnswer}
            />
          ) : (
            <div className="pt-4 text-center text-sm text-muted-foreground">{empty}</div>
          )}
        </div>
      </section>
      <style>{ACTIVITY_STYLES}</style>
    </div>
  );
};
