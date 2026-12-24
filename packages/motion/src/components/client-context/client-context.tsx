"use client";

import { DataState } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { ClientContextHeader } from "./client-context.b-header.js";
import { ClientContextKpiGrid } from "./client-context.c-kpis.js";
import { ClientContextComposer } from "./client-context.d-composer.js";
import { ClientContextTimeline } from "./client-context.d-timeline.js";
import {
  ClientContextFinancialsPanel,
  ClientContextReportsPanel,
  ClientContextSettingsPanel,
} from "./client-context.e-panels.js";
import { ClientContextTabsBar } from "./client-context.e-tabbar.js";
import { useClientContextState } from "./client-context.f-state.js";
import type {
  ClientContextClient,
  ClientContextData,
  ClientContextProps,
  ClientContextStyleVariant,
} from "./client-context.types.js";
import { clientContextPanelClass, clientContextRootClass } from "./client-context.variants.js";

const stripClientContextProps = <TSource,>(props: ClientContextProps<TSource>) => {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    onRetry: _onRetry,
    variant: _variant,
    clientId: _clientId,
    defaultClientId: _defaultClientId,
    activeTab: _activeTab,
    defaultTab: _defaultTab,
    labels: _labels,
    onClientChange: _onClientChange,
    onCreateClient: _onCreateClient,
    onSync: _onSync,
    onAddContext: _onAddContext,
    onRemoveContext: _onRemoveContext,
    onRegenerateReport: _onRegenerateReport,
    onToggleSetting: _onToggleSetting,
    className: _className,
    ...rest
  } = props;
  return rest;
};

const ClientContextNotesTab = <TSource,>({
  state,
  client,
  variant,
}: {
  state: ReturnType<typeof useClientContextState<TSource>>;
  client: ClientContextClient;
  variant: ClientContextStyleVariant;
}) => (
  <>
    <ClientContextComposer
      me={state.model.me ?? { name: "林澈", initials: "LC" }}
      draft={state.draft}
      attachedFiles={state.attachedFiles}
      reports={client.reports}
      labels={state.labels}
      onDraftChange={state.setDraft}
      onAttachFiles={(files) => state.setAttachedFiles((prev) => [...prev, ...files])}
      onRemoveAttachedFile={(id) =>
        state.setAttachedFiles((prev) => prev.filter((item) => item.id !== id))
      }
      onSubmit={state.handleAddContext}
    />
    <ClientContextTimeline
      entries={state.visibleEntries}
      reportTitles={client.reports.map((item) => item.title)}
      variant={variant}
      query={state.query}
      hasFilter={Boolean(state.query.trim() || state.filter !== "all")}
      labels={state.labels}
      onSelectReport={state.handleJumpToReport}
      onRemoveEntry={state.handleRemoveEntry}
      onResetFilters={() => {
        state.setQuery("");
        state.setFilter("all");
      }}
    />
  </>
);

const ClientContextTabContent = <TSource,>({
  state,
  client,
  variant,
}: {
  state: ReturnType<typeof useClientContextState<TSource>>;
  client: ClientContextClient;
  variant: ClientContextStyleVariant;
}) => {
  if (state.activeTab === "reports") {
    return (
      <ClientContextReportsPanel
        reports={client.reports}
        expandedReportId={state.expandedReportId}
        regeneratedId={state.regeneratedId}
        labels={state.labels}
        onToggleReport={(id) => state.setExpandedReportId((prev) => (prev === id ? null : id))}
        onMentionReport={state.handleMentionReport}
        onRegenerateReport={state.handleRegenerateReport}
      />
    );
  }
  if (state.activeTab === "financials") {
    return (
      <ClientContextFinancialsPanel
        kpis={client.kpis}
        variant={variant}
        focusedKpiId={state.focusedKpiId}
        labels={state.labels}
        onToggleFocus={state.handleToggleKpi}
      />
    );
  }
  if (state.activeTab === "settings") {
    return (
      <ClientContextSettingsPanel
        settings={state.resolvedSettings}
        labels={state.labels}
        onToggle={state.handleToggleSetting}
      />
    );
  }
  return <ClientContextNotesTab state={state} client={client} variant={variant} />;
};

const ClientContextContent = <TSource,>({
  state,
  variant,
}: {
  state: ReturnType<typeof useClientContextState<TSource>>;
  variant: ClientContextStyleVariant;
}) => {
  const client = state.activeClient;
  if (!client) return null;
  return (
    <>
      <ClientContextHeader
        client={client}
        clients={state.clients}
        variant={variant}
        syncState={state.syncState}
        labels={state.labels}
        onSync={state.handleSync}
        onSelectClient={state.handleSelectClient}
        onCreateClient={state.handleCreateClient}
      />
      <ClientContextKpiGrid
        clientId={client.id}
        kpis={client.kpis}
        variant={variant}
        focusedKpiId={state.focusedKpiId}
        onToggleFocus={state.handleToggleKpi}
      />
      <div data-slot="client-context-workspace" className={clientContextPanelClass(variant)}>
        <ClientContextTabsBar
          activeTab={state.activeTab}
          query={state.query}
          filter={state.filter}
          entries={state.allEntries}
          labels={state.labels}
          onTabChange={state.setActiveTab}
          onQueryChange={state.setQuery}
          onFilterChange={state.setFilter}
        />
        <div role="tabpanel">
          <ClientContextTabContent state={state} client={client} variant={variant} />
        </div>
      </div>
    </>
  );
};

export const ClientContext = <TSource = ClientContextData,>(props: ClientContextProps<TSource>) => {
  const variant: ClientContextStyleVariant = props.variant ?? "clean";
  const state = useClientContextState(props);

  return (
    <section
      {...stripClientContextProps(props)}
      aria-label={props["aria-label"] ?? state.labels.regionLabel}
      data-slot="client-context"
      data-variant={variant}
      data-status={state.resolvedStatus}
      aria-busy={state.resolvedStatus === "loading" || undefined}
      className={cn(clientContextRootClass(variant), props.className)}
    >
      <DataState
        status={state.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
      >
        <ClientContextContent state={state} variant={variant} />
      </DataState>
    </section>
  );
};
