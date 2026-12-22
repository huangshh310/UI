"use client";

/**
 * AgentChatRailScreen 次级可检索会话列表侧栏部件。
 */
import { cn } from "@matt-ui/utils";
import { MessageSquare, Pin, Plus, Search } from "lucide-react";
import { formatRailNumber, partitionRailSessions } from "./agent-chat-rail-screen.a-model.js";
import { RailProjectSwitcher } from "./agent-chat-rail-screen.b-rail.js";
import type {
  AgentChatRailLabels,
  AgentChatRailProject,
  AgentChatRailSession,
} from "./agent-chat-rail-screen.types.js";
import {
  agentChatRailPaneVariants,
  railCompactButtonClass,
  railScrollContainerClass,
  railSearchInputClass,
  railSessionRowClass,
} from "./agent-chat-rail-screen.variants.js";

interface RailSessionRowProps {
  session: AgentChatRailSession;
  active: boolean;
  labels: AgentChatRailLabels;
  formatValue?: (value: number) => string;
  onSelect: (id: string) => void;
  onTogglePin: (id: string, nextPinned: boolean) => void;
}

const RailSessionRow = (p: RailSessionRowProps) => (
  <li className="group flex items-start gap-1">
    <button
      type="button"
      aria-current={p.active ? "page" : undefined}
      onClick={() => p.onSelect(p.session.id)}
      className={railSessionRowClass}
    >
      <span className="flex w-full items-center justify-between gap-1.5">
        <span className="truncate text-xs font-medium text-foreground">{p.session.title}</span>
        {p.session.updatedAt && (
          <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
            {p.session.updatedAt}
          </span>
        )}
      </span>
      {p.session.preview && (
        <span className="line-clamp-1 text-[11px] text-muted-foreground">{p.session.preview}</span>
      )}
      {p.session.citationCount !== undefined && (
        <span className="mt-0.5 font-mono text-[10px] text-muted-foreground">
          {p.labels.citationsCountLabel(formatRailNumber(p.session.citationCount, p.formatValue))}
        </span>
      )}
    </button>
    <button
      type="button"
      aria-label={p.session.pinned ? p.labels.unpinSession : p.labels.pinSession}
      aria-pressed={Boolean(p.session.pinned)}
      onClick={() => p.onTogglePin(p.session.id, !p.session.pinned)}
      className={cn(
        railCompactButtonClass,
        "mt-1",
        p.session.pinned ? "text-info" : "opacity-60 hover:opacity-100",
      )}
    >
      <Pin className="size-3.5" aria-hidden="true" />
    </button>
  </li>
);

interface RailSessionGroupProps {
  heading: string;
  sessions: readonly AgentChatRailSession[];
  activeSessionId: string;
  labels: AgentChatRailLabels;
  formatValue?: (value: number) => string;
  onSelect: (id: string) => void;
  onTogglePin: (id: string, nextPinned: boolean) => void;
}

const RailSessionGroup = (p: RailSessionGroupProps) => {
  if (p.sessions.length === 0) return null;
  return (
    <div className="space-y-1">
      <p className="m-0 px-2.5 text-[11px] font-medium text-muted-foreground">{p.heading}</p>
      <ul className="m-0 list-none space-y-0.5 p-0">
        {p.sessions.map((session) => (
          <RailSessionRow
            key={session.id}
            session={session}
            active={session.id === p.activeSessionId}
            labels={p.labels}
            formatValue={p.formatValue}
            onSelect={p.onSelect}
            onTogglePin={p.onTogglePin}
          />
        ))}
      </ul>
    </div>
  );
};

const RailSessionSearchToolbar = ({
  query,
  labels,
  onSearchChange,
  onNewSession,
}: {
  query: string;
  labels: AgentChatRailLabels;
  onSearchChange: (value: string) => void;
  onNewSession: () => void;
}) => (
  <div className="flex items-center gap-1.5 border-b border-border p-2.5">
    <div className="relative min-w-0 flex-1">
      <Search
        className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <input
        type="search"
        value={query}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder={labels.searchSessionsPlaceholder}
        aria-label={labels.searchSessionsPlaceholder}
        className={railSearchInputClass}
      />
    </div>
    <button
      type="button"
      aria-label={labels.newSessionAction}
      title={labels.newSessionAction}
      onClick={onNewSession}
      className="box-border inline-flex size-8 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border border-border bg-card p-0 text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
    >
      <Plus className="size-4" aria-hidden="true" />
    </button>
  </div>
);

export interface RailSessionSidebarProps {
  projects: readonly AgentChatRailProject[];
  sessions: readonly AgentChatRailSession[];
  activeProjectId: string;
  activeSessionId: string;
  pinnedOverrides: Readonly<Record<string, boolean>>;
  searchQuery: string;
  navAriaLabel: string;
  labels: AgentChatRailLabels;
  formatValue?: (value: number) => string;
  onSearchChange: (value: string) => void;
  onSelectProject: (projectId: string) => void;
  onSelectSession: (sessionId: string) => void;
  onNewSession: () => void;
  onTogglePinSession: (sessionId: string, nextPinned: boolean) => void;
}

const RailSessionGroupsBody = (p: {
  pinned: readonly AgentChatRailSession[];
  recent: readonly AgentChatRailSession[];
  activeSessionId: string;
  labels: AgentChatRailLabels;
  formatValue?: (value: number) => string;
  onSelectSession: (sessionId: string) => void;
  onTogglePinSession: (sessionId: string, nextPinned: boolean) => void;
}) => {
  if (p.pinned.length === 0 && p.recent.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-1.5 py-10 text-center">
        <MessageSquare className="size-4 text-muted-foreground" aria-hidden="true" />
        <p className="m-0 text-xs text-muted-foreground">{p.labels.emptySessions}</p>
      </div>
    );
  }
  return (
    <>
      <RailSessionGroup
        heading={p.labels.pinnedHeading}
        sessions={p.pinned}
        activeSessionId={p.activeSessionId}
        labels={p.labels}
        formatValue={p.formatValue}
        onSelect={p.onSelectSession}
        onTogglePin={p.onTogglePinSession}
      />
      <RailSessionGroup
        heading={p.labels.recentHeading}
        sessions={p.recent}
        activeSessionId={p.activeSessionId}
        labels={p.labels}
        formatValue={p.formatValue}
        onSelect={p.onSelectSession}
        onTogglePin={p.onTogglePinSession}
      />
    </>
  );
};

export const RailSessionSidebar = (p: RailSessionSidebarProps) => {
  const { pinned, recent } = partitionRailSessions(p.sessions, p.pinnedOverrides);

  return (
    <aside
      aria-label={p.navAriaLabel}
      data-slot="agent-chat-rail-sidebar"
      className={agentChatRailPaneVariants({ pane: "sidebar" })}
    >
      <RailProjectSwitcher
        projects={p.projects}
        activeProjectId={p.activeProjectId}
        labels={p.labels}
        formatValue={p.formatValue}
        onSelectProject={p.onSelectProject}
      />
      <RailSessionSearchToolbar
        query={p.searchQuery}
        labels={p.labels}
        onSearchChange={p.onSearchChange}
        onNewSession={p.onNewSession}
      />
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={cn(railScrollContainerClass, "space-y-4 p-2")}
      >
        <RailSessionGroupsBody
          pinned={pinned}
          recent={recent}
          activeSessionId={p.activeSessionId}
          labels={p.labels}
          formatValue={p.formatValue}
          onSelectSession={p.onSelectSession}
          onTogglePinSession={p.onTogglePinSession}
        />
      </div>
    </aside>
  );
};
