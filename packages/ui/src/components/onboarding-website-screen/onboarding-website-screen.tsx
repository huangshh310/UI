"use client";

import { cn } from "@matt-ui/utils";
import { useCallback, useMemo, useRef, useState } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import {
  createWebsiteSourceItem,
  DEFAULT_ONBOARDING_WEBSITE_LABELS,
  hasDuplicateWebsiteSource,
  isOnboardingWebsiteDataEmpty,
  parseSafeWebsiteUrl,
  stripOnboardingWebsiteProps,
} from "./onboarding-website-screen.a-model.js";
import { OnboardingWebsiteFormPane } from "./onboarding-website-screen.b-form.js";
import { OnboardingWebsiteTablePane } from "./onboarding-website-screen.c-table.js";
import type {
  OnboardingWebsiteCategory,
  OnboardingWebsiteScreenData,
  OnboardingWebsiteScreenLabels,
  OnboardingWebsiteScreenProps,
  OnboardingWebsiteSourceItem,
} from "./onboarding-website-screen.types.js";
import { onboardingWebsiteRootVariants } from "./onboarding-website-screen.variants.js";

const useWebsiteSourceActions = <TSource,>(
  props: OnboardingWebsiteScreenProps<TSource>,
  sources: readonly OnboardingWebsiteSourceItem[],
  labels: OnboardingWebsiteScreenLabels,
  setInternalSources: (next: OnboardingWebsiteSourceItem[]) => void,
  setErrorMessage: (msg: string) => void,
) => {
  const seqRef = useRef(sources.length + 1);

  const commitAddUrl = useCallback(
    (rawUrl: string, targetCategory: OnboardingWebsiteCategory): boolean => {
      if (!rawUrl.trim()) {
        setErrorMessage(labels.emptyInputError);
        return false;
      }
      const parsed = parseSafeWebsiteUrl(rawUrl);
      if (!parsed) {
        setErrorMessage(labels.protocolError);
        return false;
      }
      if (hasDuplicateWebsiteSource(sources, parsed.normalizedKey)) {
        setErrorMessage(labels.duplicateError);
        return false;
      }
      setErrorMessage("");
      const created = createWebsiteSourceItem(parsed, targetCategory, labels, seqRef.current++);
      const next = [...sources, created];
      if (props.sources === undefined) setInternalSources(next);
      props.onSourcesChange?.(next);
      props.onAddSource?.(created);
      return true;
    },
    [labels, props, setErrorMessage, setInternalSources, sources],
  );

  const handleRemoveSource = useCallback(
    (target: OnboardingWebsiteSourceItem) => {
      const next = sources.filter((item) => item.id !== target.id);
      if (props.sources === undefined) setInternalSources(next);
      props.onSourcesChange?.(next);
      props.onRemoveSource?.(target);
    },
    [props, setInternalSources, sources],
  );

  return { commitAddUrl, handleRemoveSource };
};

const useOnboardingWebsiteState = <TSource,>(props: OnboardingWebsiteScreenProps<TSource>) => {
  const adapted = useAdaptedData<OnboardingWebsiteScreenData, TSource>(props);
  const model = useMemo<OnboardingWebsiteScreenData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo<OnboardingWebsiteScreenLabels>(
    () => ({ ...DEFAULT_ONBOARDING_WEBSITE_LABELS, ...props.labels }),
    [props.labels],
  );
  const [internalSources, setInternalSources] = useState<OnboardingWebsiteSourceItem[]>(() => [
    ...(props.defaultSources ?? model.sources ?? []),
  ]);
  const sources = props.sources ?? internalSources;
  const [urlInput, setUrlInput] = useState("");
  const [category, setCategory] = useState<OnboardingWebsiteCategory>("website");
  const [errorMessage, setErrorMessage] = useState("");
  const { commitAddUrl, handleRemoveSource } = useWebsiteSourceActions(
    props,
    sources,
    labels,
    setInternalSources,
    setErrorMessage,
  );
  const handleSubmitUrl = useCallback(() => {
    if (commitAddUrl(urlInput, category)) setUrlInput("");
  }, [category, commitAddUrl, urlInput]);
  const handleQuickAdd = useCallback(
    (url: string, targetCategory: OnboardingWebsiteCategory) => {
      commitAddUrl(url, targetCategory);
    },
    [commitAddUrl],
  );
  const handleContinue = useCallback(() => {
    props.onContinue?.([...sources]);
  }, [props, sources]);

  return {
    model,
    labels,
    sources,
    urlInput,
    setUrlInput,
    category,
    setCategory,
    errorMessage,
    setErrorMessage,
    handleSubmitUrl,
    handleQuickAdd,
    handleRemoveSource,
    handleContinue,
    resolvedStatus: resolveDataStatus(props.status, isOnboardingWebsiteDataEmpty(adapted)),
  };
};

const OnboardingWebsiteBody = <TSource,>({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useOnboardingWebsiteState<TSource>>;
  formatValue?: (value: number) => string;
}) => (
  <div className="grid min-h-0 flex-1 grid-cols-1 @[880px]:grid-cols-[minmax(320px,42%)_minmax(0,1fr)]">
    <OnboardingWebsiteFormPane
      stepBadge={state.model.stepBadge}
      title={state.model.title}
      subtitle={state.model.subtitle}
      urlInput={state.urlInput}
      category={state.category}
      errorMessage={state.errorMessage}
      sources={state.sources}
      suggestedUrls={state.model.suggestedUrls ?? []}
      labels={state.labels}
      onUrlInputChange={(val) => {
        state.setUrlInput(val);
        if (state.errorMessage) state.setErrorMessage("");
      }}
      onCategoryChange={state.setCategory}
      onSubmitUrl={state.handleSubmitUrl}
      onQuickAdd={state.handleQuickAdd}
      onRemoveSource={state.handleRemoveSource}
      onContinue={state.handleContinue}
    />
    <OnboardingWebsiteTablePane
      tableTitle={state.model.tableTitle}
      tableSubtitle={state.model.tableSubtitle}
      sources={state.sources}
      labels={state.labels}
      formatValue={formatValue}
      onRemoveSource={state.handleRemoveSource}
    />
  </div>
);

export const OnboardingWebsiteScreen = <TSource = OnboardingWebsiteScreenData,>(
  props: OnboardingWebsiteScreenProps<TSource>,
) => {
  const s = useOnboardingWebsiteState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripOnboardingWebsiteProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="onboarding-website-screen"
      className={cn(onboardingWebsiteRootVariants({ inShell }), !inShell && props.className)}
      style={inShell ? undefined : props.style}
    >
      <DataState
        status={s.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={s.labels}
        className="flex min-h-full flex-1 flex-col"
      >
        <OnboardingWebsiteBody state={s} formatValue={props.formatValue} />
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
