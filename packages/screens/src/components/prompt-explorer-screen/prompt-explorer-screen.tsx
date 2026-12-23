"use client";

import { cn } from "@matt-ui/utils";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState } from "@matt-ui/ui/data-state";
import { stripPromptExplorerProps } from "./prompt-explorer-screen.a-model.js";
import { usePromptExplorerState } from "./prompt-explorer-screen.a-state.js";
import { PromptExplorerHero } from "./prompt-explorer-screen.b-hero.js";
import { PromptExplorerRelatedSection } from "./prompt-explorer-screen.c-related.js";
import { PromptExplorerBoards } from "./prompt-explorer-screen.d-lists.js";
import type {
  PromptExplorerScreenData,
  PromptExplorerScreenProps,
} from "./prompt-explorer-screen.types.js";
import {
  promptExplorerRootVariants,
  promptExplorerScrollClass,
} from "./prompt-explorer-screen.variants.js";

const PromptExplorerMainScroll = <TSource,>({
  state,
  formatValue,
}: {
  state: ReturnType<typeof usePromptExplorerState<TSource>>;
  formatValue?: (value: number) => string;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={promptExplorerScrollClass}
  >
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-5">
      <PromptExplorerRelatedSection
        activeTopic={state.activeTopic}
        items={state.relatedItems}
        selectedPromptId={state.selectedPromptId}
        bookmarkedSet={state.bookmarkedSet}
        labels={state.labels}
        formatValue={formatValue}
        onInspectPrompt={state.handleInspect}
        onToggleBookmark={state.handleToggleBookmark}
        onResetFilters={state.handleResetFilters}
      />
      <PromptExplorerBoards
        browseView={state.browseView}
        popularPrompts={state.popularItems}
        risingPrompts={state.risingItems}
        bookmarkedSet={state.bookmarkedSet}
        labels={state.labels}
        formatValue={formatValue}
        onChangeBrowseView={state.setBrowseView}
        onFillSearch={state.handleFillSearch}
        onToggleBookmark={state.handleToggleBookmark}
      />
    </div>
  </div>
);

const PromptExplorerBody = <TSource,>({
  state,
  formatValue,
}: {
  state: ReturnType<typeof usePromptExplorerState<TSource>>;
  formatValue?: (value: number) => string;
}) => (
  <div className="flex min-h-0 flex-1 flex-col">
    <PromptExplorerHero
      title={state.model.title}
      subtitle={state.model.subtitle}
      badge={state.model.badge}
      query={state.query}
      regions={state.regions}
      models={state.models}
      selectedRegion={state.selectedRegion}
      selectedModel={state.selectedModel}
      labels={state.labels}
      onQueryChange={state.setQuery}
      onRegionChange={state.setSelectedRegion}
      onModelChange={state.setSelectedModel}
      onAnalyze={state.handleAnalyze}
    />
    <PromptExplorerMainScroll state={state} formatValue={formatValue} />
  </div>
);

export const PromptExplorerScreen = <TSource = PromptExplorerScreenData,>(
  props: PromptExplorerScreenProps<TSource>,
) => {
  const state = usePromptExplorerState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripPromptExplorerProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="prompt-explorer-screen"
      className={cn(promptExplorerRootVariants({ inShell }), !inShell && props.className)}
      style={inShell ? undefined : props.style}
    >
      <DataState
        status={state.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
        className="flex min-h-0 flex-1 flex-col"
      >
        <PromptExplorerBody state={state} formatValue={props.formatValue} />
      </DataState>
    </div>
  );

  if (!props.shell) return screenNode;
  return (
    <AppShell
      {...domProps}
      frame={props.shell}
      data={props.shellData}
      header={false}
      showWorkspace={false}
      className={props.className}
      style={props.style}
    >
      {screenNode}
    </AppShell>
  );
};
