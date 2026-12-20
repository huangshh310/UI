"use client";

import { cn } from "@matt-ui/utils";
import { useMemo, useState } from "react";
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "../data-state/index.js";
import { CursorDocument } from "./agent-cursors.document.js";
import { CursorHeader, ViewButtons } from "./agent-cursors.header.js";
import { DEFAULT_AGENT_CURSORS_LABELS, defaultCursorCost } from "./agent-cursors.model.js";
import { CursorPage } from "./agent-cursors.overlay.js";
import type {
  AgentCursorsBaseProps,
  AgentCursorsData,
  AgentCursorsLabels,
  AgentCursorsProps,
} from "./agent-cursors.types.js";
import { agentCursorsVariants, cursorAnimations, cursorSurface } from "./agent-cursors.variants.js";

function nativeDivProps<TSource>(props: AgentCursorsProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    height: _height,
    tabs: _tabs,
    tab: _tab,
    defaultTab: _defaultTab,
    onTabChange: _onTabChange,
    following: _following,
    defaultFollowing: _defaultFollowing,
    onFollowingChange: _onFollowingChange,
    formatCost: _formatCost,
    labels: _labels,
    onAccept: _onAccept,
    onReject: _onReject,
    onAcceptAll: _onAcceptAll,
    onReply: _onReply,
    onResolveComment: _onResolveComment,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useCursorsControls(props: AgentCursorsBaseProps) {
  const [innerTab, setInnerTab] = useState(props.defaultTab ?? props.tabs?.[0]?.id);
  const [innerFollowing, setInnerFollowing] = useState<string | null>(
    props.defaultFollowing ?? null,
  );
  const activeTab = props.tab ?? innerTab;
  const activeFollowing = props.following === undefined ? innerFollowing : props.following;

  const selectTab = (id: string) => {
    if (props.tab === undefined) setInnerTab(id);
    props.onTabChange?.(id);
  };
  const toggleFollow = (id: string) => {
    const next = activeFollowing === id ? null : id;
    if (props.following === undefined) setInnerFollowing(next);
    props.onFollowingChange?.(next);
  };
  return { activeTab, activeFollowing, selectTab, toggleFollow };
}

interface CursorsBodyProps {
  props: AgentCursorsBaseProps;
  status: DataStatus;
  settled?: AgentCursorsData;
  activeTab?: string;
  activeFollowing: string | null;
  formatCost: (amount: number) => string;
  labels: AgentCursorsLabels;
}

const CursorsBody = ({
  props,
  status,
  settled,
  activeTab,
  activeFollowing,
  formatCost,
  labels,
}: CursorsBodyProps) => (
  <DataState
    status={status}
    error={props.error}
    onRetry={props.onRetry}
    loadingState={props.loadingState}
    emptyState={props.emptyState}
    errorState={props.errorState}
    labels={labels}
    skeletonRows={4}
  >
    {settled && (
      <CursorPage
        key={activeTab}
        data={settled}
        height={props.height}
        following={activeFollowing}
        formatCost={formatCost}
        onReply={props.onReply}
        onResolveComment={props.onResolveComment}
        labels={labels}
      >
        <CursorDocument
          agents={settled.agents}
          blocks={settled.blocks}
          suggestions={settled.suggestions}
          onAccept={props.onAccept}
          onReject={props.onReject}
          labels={labels}
        />
      </CursorPage>
    )}
  </DataState>
);

const pendingAnnouncement = (settled: AgentCursorsData | undefined, labels: AgentCursorsLabels) => {
  const suggestions = settled?.suggestions;
  const latest = suggestions?.at(-1);
  return latest ? labels.pendingSuggestionsSr(suggestions!.length, latest.note) : null;
};

export function AgentCursors<TSource = AgentCursorsData>(props: AgentCursorsProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data || data.blocks.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_CURSORS_LABELS, ...props.labels }),
    [props.labels],
  );
  const controls = useCursorsControls(props);
  const formatCost = props.formatCost ?? defaultCursorCost;
  const settled = status === "success" ? data : undefined;

  return (
    <div
      data-slot="agent-cursors"
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn(agentCursorsVariants, props.className)}
      {...nativeDivProps(props)}
    >
      <ViewButtons
        tabs={props.tabs}
        activeTab={controls.activeTab}
        onSelectTab={controls.selectTab}
      />
      <div data-slot="agent-cursors-surface" className={cursorSurface}>
        <CursorHeader
          title={props.title ?? labels.untitled}
          data={settled}
          following={controls.activeFollowing}
          follow={controls.toggleFollow}
          formatCost={formatCost}
          onAcceptAll={props.onAcceptAll}
          labels={labels}
        />
        <CursorsBody
          props={props}
          status={status}
          settled={settled}
          activeTab={controls.activeTab}
          activeFollowing={controls.activeFollowing}
          formatCost={formatCost}
          labels={labels}
        />
        <output aria-live="polite" className="sr-only">
          {pendingAnnouncement(settled, labels)}
        </output>
      </div>
      <style>{cursorAnimations}</style>
    </div>
  );
}
