"use client";

/** PromptLibrary：支持模板检索、句内行内变量填写、实时组装预览与 Token 估算的提示词模板库。 */
import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { useId, useMemo, useState } from "react";
import { PromptFooterBar } from "./prompt-library.footer.js";
import {
  assemblePrompt,
  buildDefaultVariableMap,
  estimateTokens,
  extractUniqueVariables,
  parsePromptBody,
} from "./prompt-library.model.js";
import { PromptEditorPane, PromptSidebar } from "./prompt-library.parts.js";
import type { PromptLibraryProps, PromptTemplate } from "./prompt-library.types.js";
import { plInner, plRoot } from "./prompt-library.variants.js";

const EMPTY_VALUES: Record<string, string> = {};

function stripPromptProps(props: PromptLibraryProps) {
  const {
    templates: _t,
    value: _v,
    defaultValue: _dv,
    onSelect: _os,
    onUse: _ou,
    onCopy: _oc,
    title: _ti,
    useLabel: _ul,
    surface: _sf,
    className: _c,
    ...rest
  } = props;
  return rest;
}

function filterTemplates(
  templates: readonly PromptTemplate[],
  query: string,
): readonly PromptTemplate[] {
  const q = query.trim().toLowerCase();
  if (!q) return templates;
  return templates.filter(
    (t) => t.title.toLowerCase().includes(q) || (t.category?.toLowerCase().includes(q) ?? false),
  );
}

function resolveTemplateValues(
  varStore: Record<string, Record<string, string>>,
  tpl?: PromptTemplate,
): Record<string, string> {
  if (!tpl || !Object.hasOwn(varStore, tpl.id)) return EMPTY_VALUES;
  return varStore[tpl.id] ?? EMPTY_VALUES;
}

function usePromptDerived(
  props: PromptLibraryProps,
  innerId: string,
  query: string,
  varStore: Record<string, Record<string, string>>,
  focusedVar: string | null,
) {
  const activeTemplate =
    props.templates.find((t) => t.id === (props.value ?? innerId)) ?? props.templates[0];
  const filtered = useMemo(() => filterTemplates(props.templates, query), [props.templates, query]);
  const parts = useMemo(
    () => (activeTemplate ? parsePromptBody(activeTemplate.body) : []),
    [activeTemplate],
  );
  const variables = useMemo(() => extractUniqueVariables(parts), [parts]);
  const currentValues = resolveTemplateValues(varStore, activeTemplate);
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

function usePromptLibraryState(props: PromptLibraryProps) {
  const [innerId, setInnerId] = useState(props.defaultValue ?? props.templates[0]?.id ?? "");
  const [query, setQuery] = useState("");
  const [varStore, setVarStore] = useState(() => buildDefaultVariableMap(props.templates));
  const [focusedVar, setFocusedVar] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const d = usePromptDerived(props, innerId, query, varStore, focusedVar);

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
    props.onSelect?.(id);
  };
  const handleCopy = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard)
      void navigator.clipboard.writeText(d.assembled);
    setCopied(true);
    props.onCopy?.(d.assembled);
    setTimeout(() => setCopied(false), 1400);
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

function PromptLibraryBody({
  props,
  s,
  layoutId,
  reducedMotion,
}: {
  props: PromptLibraryProps;
  s: ReturnType<typeof usePromptLibraryState>;
  layoutId: string;
  reducedMotion: boolean;
}) {
  return (
    <div className={plInner}>
      <PromptSidebar
        title={props.title ?? "提示词"}
        templates={props.templates}
        filtered={s.filtered}
        activeId={s.activeTemplate?.id ?? ""}
        query={s.query}
        layoutId={layoutId}
        reducedMotion={reducedMotion}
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
          reducedMotion={reducedMotion}
          onChangeVar={s.handleVarChange}
          onFocusVar={s.setFocusedVar}
          onBlurVar={() => s.setFocusedVar(null)}
        />
      )}
    </div>
  );
}

export function PromptLibrary(props: PromptLibraryProps) {
  const s = usePromptLibraryState(props);
  const layoutId = `pl-nav-${useId()}`;
  const reducedMotion = Boolean(useReducedMotion());

  return (
    <article
      aria-label={props.title ?? "提示词模板库"}
      data-slot="prompt-library"
      data-surface={props.surface ?? "clean"}
      className={cn(plRoot, props.className)}
      {...stripPromptProps(props)}
    >
      <PromptLibraryBody props={props} s={s} layoutId={layoutId} reducedMotion={reducedMotion} />
      <PromptFooterBar
        focusedVar={s.focusedVar}
        focusedDescription={s.focusedDesc}
        tokenEstimate={estimateTokens(s.assembled)}
        allFilled={s.allFilled}
        copied={s.copied}
        useLabel={props.useLabel ?? "使用提示词"}
        onCopy={s.handleCopy}
        onUse={s.handleUse}
      />
    </article>
  );
}
