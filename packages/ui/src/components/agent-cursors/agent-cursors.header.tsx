"use client";

import { cn } from "@matt-ui/utils";
import { FileText } from "lucide-react";
import type { ReactNode } from "react";
import type {
  AgentCursor,
  AgentCursorsBaseProps,
  AgentCursorsData,
  AgentCursorsLabels,
  CursorAgent,
} from "./agent-cursors.types.js";
import { cursorControl } from "./agent-cursors.variants.js";

interface FaceProps {
  agent: CursorAgent;
  cursors: Readonly<Record<string, AgentCursor | null>>;
  following: string | null;
  follow: (id: string) => void;
  labels: AgentCursorsLabels;
}

const Face = ({ agent, cursors, following, follow, labels }: FaceProps) => {
  const active = following === agent.id;
  const cursor = Object.hasOwn(cursors, agent.id) ? cursors[agent.id] : null;
  const label = `${agent.name} · ${cursor ? (cursor.doing ?? labels.online) : labels.away}`;
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? labels.unfollow(label) : labels.follow(label)}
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

interface HeaderMetaProps {
  data: AgentCursorsData;
  following: string | null;
  follow: (id: string) => void;
  formatCost: (amount: number) => string;
  onAcceptAll?: () => void;
  labels: AgentCursorsLabels;
}

const HeaderStats = ({
  suggestionsCount,
  present,
  cost,
  formatCost,
  onAcceptAll,
  labels,
}: {
  suggestionsCount: number;
  present: number;
  cost: number;
  formatCost: (amount: number) => string;
  onAcceptAll?: () => void;
  labels: AgentCursorsLabels;
}) => (
  <>
    <span className="hidden tabular-nums @min-[520px]:inline">
      {suggestionsCount ? labels.suggestionsCount(suggestionsCount) : labels.presentCount(present)}
    </span>
    {cost > 0 && (
      <span className="hidden font-medium text-foreground tabular-nums @min-[400px]:inline">
        {formatCost(cost)}
      </span>
    )}
    {onAcceptAll && (
      <button
        type="button"
        disabled={suggestionsCount < 2}
        className={cn(
          cursorControl,
          "h-7 shrink-0 rounded-md bg-foreground px-2.5 font-medium text-background hover:bg-foreground/90 disabled:bg-muted disabled:text-muted-foreground",
        )}
        onClick={onAcceptAll}
      >
        {labels.acceptAll}
      </button>
    )}
  </>
);

const CursorHeaderMeta = ({
  data,
  following,
  follow,
  formatCost,
  onAcceptAll,
  labels,
}: HeaderMetaProps) => {
  const present = data.agents.filter(
    (a) => Object.hasOwn(data.cursors, a.id) && data.cursors[a.id],
  ).length;
  const cost = data.agents.reduce((sum, a) => sum + (a.cost ?? 0), 0);
  return (
    <>
      <div className="flex max-w-full flex-wrap items-center gap-1 @max-[320px]:mr-auto">
        {data.agents.map((agent) => (
          <Face
            key={agent.id}
            agent={agent}
            cursors={data.cursors}
            follow={follow}
            following={following}
            labels={labels}
          />
        ))}
      </div>
      <HeaderStats
        suggestionsCount={data.suggestions?.length ?? 0}
        present={present}
        cost={cost}
        formatCost={formatCost}
        onAcceptAll={onAcceptAll}
        labels={labels}
      />
    </>
  );
};

export const CursorHeader = ({
  title,
  data,
  ...rest
}: Omit<HeaderMetaProps, "data"> & { title: ReactNode; data?: AgentCursorsData }) => (
  <div
    data-slot="agent-cursors-header"
    className="flex min-h-11 flex-wrap items-center gap-x-2 gap-y-1 border-0 border-b border-solid border-border px-3 py-1.5 text-xs text-muted-foreground"
  >
    <div className="mr-auto hidden min-w-0 flex-1 items-center gap-2 @min-[320px]:flex">
      <FileText aria-hidden="true" className="size-3.5 shrink-0" />
      <span className="truncate" title={typeof title === "string" ? title : undefined}>
        {title}
      </span>
    </div>
    {data && <CursorHeaderMeta data={data} {...rest} />}
  </div>
);

export const ViewButtons = ({
  tabs,
  activeTab,
  onSelectTab,
}: {
  tabs: AgentCursorsBaseProps["tabs"];
  activeTab?: string;
  onSelectTab: (id: string) => void;
}) => {
  if (!tabs?.length) return null;
  return (
    <div data-slot="agent-cursors-tabs" className="mb-1.5 flex flex-wrap gap-1.5">
      {tabs.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-pressed={item.id === activeTab}
          onClick={() => onSelectTab(item.id)}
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
