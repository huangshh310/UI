"use client";

/**
 * PromptLibrary：支持模板检索、句内行内变量填写、实时组装预览与 Token 估算的提示词模板库。
 * 数据由使用者通过 data / adapter 提供，支持加载 / 空 / 错误状态与使用、复制回调。
 */
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { useId, useMemo, useState } from "react";
import { PromptFooterBar } from "./prompt-library.footer.js";
import {
  assemblePrompt,
  DEFAULT_PROMPT_LIBRARY_LABELS,
  estimateTokens,
  extractUniqueVariables,
  filterTemplates,
  formatTokenCount,
  parsePromptBody,
  resolveTemplateValues,
  type PromptLibraryView,
} from "./prompt-library.model.js";
import { PromptEditorPane, PromptSidebar } from "./prompt-library.parts.js";
import type {
  PromptLibraryBaseProps,
  PromptLibraryData,
  PromptLibraryProps,
  PromptTemplate,
} from "./prompt-library.types.js";
import { plInner, plRoot } from "./prompt-library.variants.js";

const EMPTY_TEMPLATES: readonly PromptTemplate[] = [];

function stripPromptProps<TSource>(props: PromptLibraryProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    value: _v,
    defaultValue: _dv,
    onValueChange: _ov,
    query: _q,
    defaultQuery: _dq,
    onQueryChange: _oq,
    onUse: _ou,
    onCopy: _oc,
    title: _ti,
    formatValue: _fv,
    labels: _l,
    surface: _sf,
    className: _c,
    ...rest
  } = props;
  return rest;
}

function usePromptView(props: PromptLibraryBaseProps): PromptLibraryView {
  const reducedMotion = Boolean(useReducedMotion());
  const labels = useMemo(
    () => ({ ...DEFAULT_PROMPT_LIBRARY_LABELS, ...props.labels }),
    [props.labels],
  );
  return {
    labels,
    formatValue: props.formatValue ?? formatTokenCount,
    reducedMotion,
  };
}

function usePromptDerived(
  templates: readonly PromptTemplate[],
  selectedId: string,
  query: string,
  varStore: Record<string, Record<string, string>>,
  focusedVar: string | null,
) {
  const activeTemplate = templates.find((t) => t.id === selectedId) ?? templates[0];
  const filtered = useMemo(() => filterTemplates(templates, query), [templates, query]);
  const parts = useMemo(
    () => (activeTemplate ? parsePromptBody(activeTemplate.body) : []),
    [activeTemplate],
  );
  const variables = useMemo(() => extractUniqueVariables(parts), [parts]);
  const currentValues = useMemo(
    () => resolveTemplateValues(varStore, activeTemplate),
    [varStore, activeTemplate],
  );
  const filledCount = variables.filter((name) =>
    Boolean(Object.hasOwn(currentValues, name) && currentValues[name]?.trim()),
  ).length;
  const assembled = useMemo(() => assemblePrompt(parts, currentValues), [parts, currentValues]);
  const focusedDesc = focusedVar ? activeTemplate?.variables?.[focusedVar]?.description : undefined;
  const allFilled = variables.length === 0 || filledCount === variables.length;
  return {
    activeTemplate,
    filtered,
    parts,
    variables,
    currentValues,
    filledCount,
    assembled,
    focusedDesc,
    allFilled,
  };
}

function usePromptCopy(assembled: string, onCopy?: (prompt: string) => void) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(assembled);
    }
    setCopied(true);
    onCopy?.(assembled);
    setTimeout(() => setCopied(false), 1400);
  };
  return { copied, handleCopy };
}

function usePromptLibraryState(
  props: PromptLibraryBaseProps,
  templates: readonly PromptTemplate[],
) {
  const [innerId, setInnerId] = useState(props.defaultValue ?? templates[0]?.id ?? "");
  const [innerQuery, setInnerQuery] = useState(props.defaultQuery ?? "");
  const [varStore, setVarStore] = useState<Record<string, Record<string, string>>>({});
  const [focusedVar, setFocusedVar] = useState<string | null>(null);

  const query = props.query ?? innerQuery;
  const d = usePromptDerived(templates, props.value ?? innerId, query, varStore, focusedVar);
  const { copied, handleCopy } = usePromptCopy(d.assembled, props.onCopy);

  const setQuery = (next: string) => {
    if (props.query === undefined) setInnerQuery(next);
    props.onQueryChange?.(next);
  };
  const handleVarChange = (name: string, next: string) => {
    if (!d.activeTemplate) return;
    setVarStore((prev) => ({
      ...prev,
      [d.activeTemplate!.id]: { ...prev[d.activeTemplate!.id], [name]: next },
    }));
  };
  const handleSelect = (id: string) => {
    if (props.value === undefined) setInnerId(id);
    setFocusedVar(null);
    props.onValueChange?.(id);
  };
  const handleUse = () => {
    if (d.activeTemplate) props.onUse?.(d.assembled, d.activeTemplate, d.currentValues);
  };

  return {
    ...d,
    query,
    setQuery,
    focusedVar,
    setFocusedVar,
    copied,
    handleVarChange,
    handleSelect,
    handleCopy,
    handleUse,
  };
}

function PromptLibraryWorkspace({
  props,
  templates,
  s,
  titleId,
  layoutId,
  view,
}: {
  props: PromptLibraryBaseProps;
  templates: readonly PromptTemplate[];
  s: ReturnType<typeof usePromptLibraryState>;
  titleId: string;
  layoutId: string;
  view: PromptLibraryView;
}) {
  return (
    <div className={plInner}>
      <PromptSidebar
        titleId={titleId}
        title={props.title ?? view.labels.defaultTitle}
        templates={templates}
        filtered={s.filtered}
        activeId={s.activeTemplate?.id ?? ""}
        query={s.query}
        layoutId={layoutId}
        view={view}
        onQueryChange={s.setQuery}
        onSelect={s.handleSelect}
      />
      {s.activeTemplate && (
        <PromptEditorPane
          template={s.activeTemplate}
          parts={s.parts}
          variables={s.variables}
          values={s.currentValues}
          filledCount={s.filledCount}
          focusedVar={s.focusedVar}
          view={view}
          onChangeVar={s.handleVarChange}
          onFocusVar={s.setFocusedVar}
          onBlurVar={() => s.setFocusedVar(null)}
        />
      )}
    </div>
  );
}

function PromptLibrarySettled({
  props,
  templates,
  titleId,
  layoutId,
  view,
}: {
  props: PromptLibraryBaseProps;
  templates: readonly PromptTemplate[];
  titleId: string;
  layoutId: string;
  view: PromptLibraryView;
}) {
  const s = usePromptLibraryState(props, templates);
  return (
    <>
      <PromptLibraryWorkspace
        props={props}
        templates={templates}
        s={s}
        titleId={titleId}
        layoutId={layoutId}
        view={view}
      />
      <PromptFooterBar
        focusedVar={s.focusedVar}
        focusedDescription={s.focusedDesc}
        tokenEstimate={estimateTokens(s.assembled)}
        allFilled={s.allFilled}
        copied={s.copied}
        view={view}
        onCopy={props.onCopy ? s.handleCopy : undefined}
        onUse={props.onUse ? s.handleUse : undefined}
      />
    </>
  );
}

export function PromptLibrary<TSource = PromptLibraryData>(props: PromptLibraryProps<TSource>) {
  const data = useAdaptedData(props);
  const templates = data ?? EMPTY_TEMPLATES;
  const status = resolveDataStatus(props.status, templates.length === 0);
  const view = usePromptView(props);
  const titleId = useId();
  const layoutId = `pl-nav-${titleId}`;

  return (
    <article
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="prompt-library"
      data-surface={props.surface ?? "clean"}
      data-status={status}
      className={cn(plRoot, props.className)}
      {...stripPromptProps(props)}
    >
      {status === "success" ? (
        <PromptLibrarySettled
          props={props}
          templates={templates}
          titleId={titleId}
          layoutId={layoutId}
          view={view}
        />
      ) : (
        <div className="rounded-xl border border-border/80 bg-card p-4">
          <p id={titleId} className="m-0 mb-3 font-semibold text-foreground">
            {props.title ?? view.labels.defaultTitle}
          </p>
          <DataState
            status={status}
            error={props.error}
            onRetry={props.onRetry}
            loadingState={props.loadingState}
            emptyState={props.emptyState}
            errorState={props.errorState}
            labels={view.labels}
            skeletonRows={4}
          />
        </div>
      )}
    </article>
  );
}
