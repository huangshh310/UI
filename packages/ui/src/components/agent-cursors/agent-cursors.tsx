"use client";

import { cn } from "@matt-ui/utils";
import { FileText } from "lucide-react";
import { useState } from "react";
import { CursorDocument } from "./agent-cursors.document.js";
import { CursorPage } from "./agent-cursors.overlay.js";
import type { AgentCursorsProps, CursorAgent } from "./agent-cursors.types.js";
import {
  agentCursorsVariants,
  cursorAnimations,
  cursorControl,
  cursorSurface,
} from "./agent-cursors.variants.js";

const defaultCost = (amount: number) => "$" + amount.toFixed(2);

type HeaderProps = {
  props: AgentCursorsProps;
  follow: (id: string) => void;
  following: string | null;
};
const Face = ({ agent, following, follow, props }: HeaderProps & { agent: CursorAgent }) => {
  const active = following === agent.id;
  const cursor = Object.hasOwn(props.cursors, agent.id) ? props.cursors[agent.id] : null;
  const label = agent.name + " · " + (cursor ? (cursor.doing ?? "在线") : "已离开");
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={(active ? "取消跟随" : "跟随") + label}
      title={label}
      onClick={() => follow(agent.id)}
      className={cn(
        cursorControl,
        "inline-grid size-6 shrink-0 place-items-center rounded-full transition-colors duration-(--ui-duration-fast) hover:bg-accent [&_svg]:size-3.5",
        cursor ? "ring-1 ring-border" : "opacity-50",
      )}
      style={{
        color: agent.color,
        backgroundColor: active
          ? (agent.tint ?? "color-mix(in oklab,currentColor 15%,transparent)")
          : undefined,
      }}
    >
      <span aria-hidden="true" className="flex items-center justify-center">
        {agent.avatar ?? agent.name.slice(0, 1)}
      </span>
    </button>
  );
};

const CursorHeader = ({ props, follow, following }: HeaderProps) => {
  const {
    agents,
    title = "未命名",
    formatCost = defaultCost,
    suggestions = [],
    onAcceptAll,
    cursors,
  } = props;
  const present = agents.filter((a) => Object.hasOwn(cursors, a.id) && cursors[a.id]).length;
  const cost = agents.reduce((sum, a) => sum + (a.cost ?? 0), 0);
  return (
    <div className="flex min-h-11 flex-wrap items-center gap-x-2 gap-y-1 border-0 border-b border-solid border-border px-3 py-1.5 text-xs text-muted-foreground">
      <div className="mr-auto hidden min-w-0 flex-1 items-center gap-2 @min-[320px]:flex">
        <FileText aria-hidden="true" className="size-3.5 shrink-0" />
        <span className="truncate" title={title}>
          {title}
        </span>
      </div>
      <div className="flex max-w-full flex-wrap items-center gap-1 @max-[320px]:mr-auto">
        {agents.map((agent) => (
          <Face key={agent.id} agent={agent} follow={follow} following={following} props={props} />
        ))}
      </div>
      <span className="hidden tabular-nums @min-[520px]:inline">
        {suggestions.length ? suggestions.length + " 条建议" : present + " 位在线"}
      </span>
      {cost > 0 && (
        <span className="hidden font-medium text-foreground tabular-nums @min-[400px]:inline">
          {formatCost(cost)}
        </span>
      )}
      {onAcceptAll && (
        <button
          type="button"
          disabled={suggestions.length < 2}
          className={cn(
            cursorControl,
            "h-7 shrink-0 rounded-md bg-foreground px-2.5 font-medium text-background hover:bg-foreground/90 disabled:bg-muted disabled:text-muted-foreground",
          )}
          onClick={onAcceptAll}
        >
          全部接受
        </button>
      )}
    </div>
  );
};

const ViewButtons = ({
  tabs,
  tab,
  onTabChange,
}: Pick<AgentCursorsProps, "tabs" | "tab" | "onTabChange">) => {
  if (!tabs?.length) return null;
  return (
    <div className="mb-1.5 flex flex-wrap gap-1.5">
      {tabs.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-pressed={item.id === tab}
          onClick={() => onTabChange?.(item.id)}
          className={cn(
            cursorControl,
            "h-7 rounded-md bg-muted px-2.5 text-muted-foreground hover:text-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-sm aria-pressed:ring-1 aria-pressed:ring-border",
          )}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
};

const CursorContent = ({ props }: { props: AgentCursorsProps }) => {
  const {
    agents,
    blocks,
    suggestions,
    onAccept,
    onReject,
    following,
    onFollowingChange,
    formatCost = defaultCost,
    tab,
  } = props;
  const [selected, setSelected] = useState<string | null>(null);
  const current = following === undefined ? selected : following;
  const follow = (id: string) => {
    const next = current === id ? null : id;
    if (following === undefined) setSelected(next);
    onFollowingChange?.(next);
  };
  const latest = suggestions?.at(-1);
  return (
    <>
      <ViewButtons tabs={props.tabs} tab={tab} onTabChange={props.onTabChange} />
      <div className={cursorSurface}>
        <CursorHeader props={props} follow={follow} following={current} />
        <CursorPage key={tab} props={props} following={current} formatCost={formatCost}>
          <CursorDocument
            agents={agents}
            blocks={blocks}
            suggestions={suggestions}
            onAccept={onAccept}
            onReject={onReject}
          />
        </CursorPage>
        <output aria-live="polite" className="sr-only">
          {latest && "待处理建议 " + suggestions?.length + " 条。" + (latest.note ?? "")}
        </output>
      </div>
      <style>{cursorAnimations}</style>
    </>
  );
};

export const AgentCursors = (props: AgentCursorsProps) => {
  const {
    agents,
    blocks,
    cursors,
    suggestions,
    comments,
    onAccept,
    onReject,
    onAcceptAll,
    onReply,
    onResolveComment,
    following,
    onFollowingChange,
    formatCost,
    tabs,
    tab,
    onTabChange,
    title,
    className,
    height,
    ...rest
  } = props;
  return (
    <div data-slot="agent-cursors" className={cn(agentCursorsVariants, className)} {...rest}>
      <CursorContent
        props={{
          agents,
          blocks,
          cursors,
          suggestions,
          comments,
          onAccept,
          onReject,
          onAcceptAll,
          onReply,
          onResolveComment,
          following,
          onFollowingChange,
          formatCost,
          tabs,
          tab,
          onTabChange,
          title,
          height,
        }}
      />
    </div>
  );
};
