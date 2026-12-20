// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/** PromptLibrary：支持模板检索、句内行内变量填写、实时组装预览与 Token 估算的提示词模板库。 */

import { cn } from "@/lib/utils";
import { ArrowRight, Check, Copy, Search } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { type ComponentProps, useId, useMemo, useState } from "react";

export const plRoot = [
  "group/pl @container/pl box-border grid grid-cols-1 min-w-0 w-full max-w-[38.75rem] overflow-hidden font-sans text-[13px] text-card-foreground antialiased tabular-nums",
  "rounded-[12px] bg-card shadow-[0_0_0_1px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.05)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_2px_10px_rgba(0,0,0,0.45)]",
  "data-[surface=classic]:rounded-[20px] data-[surface=classic]:bg-muted/85 data-[surface=classic]:p-1 data-[surface=classic]:shadow-[0_0_0_1px_var(--ui-border),0_4px_14px_rgba(0,0,0,0.07)]",
].join(" ");

export const plInner = [
  "grid grid-cols-1 min-w-0 bg-card @min-[33rem]/pl:grid-cols-[12.75rem_minmax(0,1fr)]",
  "group-data-[surface=classic]/pl:overflow-hidden group-data-[surface=classic]/pl:rounded-2xl group-data-[surface=classic]/pl:border group-data-[surface=classic]/pl:border-border/75 group-data-[surface=classic]/pl:shadow-2xs",
].join(" ");

export const plInlineInput = [
  "col-start-1 row-start-1 w-full min-w-0 rounded-md border border-border/80 bg-muted/50 px-1.5 py-0.5 text-[13px] font-medium text-foreground outline-none transition-colors",
  "data-[filled=false]:border-dashed data-[filled=false]:border-muted-foreground/55 data-[filled=false]:bg-muted/30",
  "placeholder:font-normal placeholder:text-muted-foreground focus:border-solid focus:border-(--ui-trail) focus:bg-card focus:ring-2 focus:ring-(--ui-trail)/20",
  "group-data-[surface=classic]/pl:data-[filled=true]:border-(--ui-trail)/35 group-data-[surface=classic]/pl:data-[filled=true]:bg-(--ui-trail)/12",
].join(" ");

export const plFooter = [
  "flex flex-wrap items-center justify-between gap-2 border-t border-border/70 px-4 py-2.5 text-xs",
  "group-data-[surface=classic]/pl:border-t-0 group-data-[surface=classic]/pl:px-3.5 group-data-[surface=classic]/pl:py-2",
].join(" ");

export const plUseBtn = [
  "inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg bg-foreground px-3 text-xs font-medium text-background transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40",
  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
  "group-data-[surface=classic]/pl:rounded-full",
].join(" ");
export type PromptLibrarySurface = "clean" | "classic";

export type PromptCategoryTone = "blue" | "violet" | "amber" | "green" | "gray";

export interface PromptVariableMeta {
  description?: string;
  default?: string;
}

export interface PromptTemplate {
  id: string;
  title: string;
  category?: string;
  tone?: PromptCategoryTone;
  /** 包含 {varName} 占位符的模板正文 */
  body: string;
  variables?: Record<string, PromptVariableMeta>;
}

export interface PromptLibraryProps extends Omit<
  ComponentProps<"article">,
  "onSelect" | "onCopy" | "title"
> {
  templates: PromptTemplate[];
  value?: string;
  defaultValue?: string;
  onSelect?: (id: string) => void;
  onUse?: (prompt: string, template: PromptTemplate, values: Record<string, string>) => void;
  onCopy?: (prompt: string) => void;
  title?: string;
  useLabel?: string;
  surface?: PromptLibrarySurface;
}
interface FooterBarProps {
  focusedVar: string | null;
  focusedDescription?: string;
  tokenEstimate: number;
  allFilled: boolean;
  copied: boolean;
  useLabel: string;
  onCopy: () => void;
  onUse: () => void;
}

const PromptFooterBar = (p: FooterBarProps) => (
  <div className={plFooter}>
    <span className="min-w-0 truncate text-muted-foreground">
      {p.focusedVar && p.focusedDescription ? (
        <>
          <strong className="font-medium text-foreground">{p.focusedVar}</strong> ·{" "}
          {p.focusedDescription}
        </>
      ) : (
        `约 ${p.tokenEstimate} tokens`
      )}
    </span>
    <div className="flex shrink-0 items-center gap-2">
      <button
        type="button"
        onClick={p.onCopy}
        className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg border border-border bg-card px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-accent group-data-[surface=classic]/pl:border-transparent group-data-[surface=classic]/pl:bg-transparent"
      >
        {p.copied ? (
          <Check className="size-3.5 text-success" aria-hidden="true" />
        ) : (
          <Copy className="size-3.5 text-muted-foreground" aria-hidden="true" />
        )}
        <span>{p.copied ? "已复制" : "复制"}</span>
      </button>
      <button type="button" disabled={!p.allFilled} onClick={p.onUse} className={plUseBtn}>
        <span>{p.useLabel}</span>
        <ArrowRight className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  </div>
);
type PromptTokenPart =
  { kind: "text"; text: string } | { kind: "var"; name: string; index: number };

const CATEGORY_TONE_VAR: Record<PromptCategoryTone, string> = {
  blue: "var(--ui-trail)",
  violet: "var(--ui-context-file)",
  amber: "var(--ui-context-tools)",
  green: "var(--ui-context-summary)",
  gray: "var(--ui-muted-foreground)",
};

const MAX_BODY_LEN = 8000;

/** 线性扫描解析 `{varName}` 占位符，避免正则回溯风险。 */
export function parsePromptBody(body: string): PromptTokenPart[] {
  const safe = body.slice(0, MAX_BODY_LEN);
  const parts: PromptTokenPart[] = [];
  let cursor = 0;
  let varIndex = 0;

  while (cursor < safe.length) {
    const open = safe.indexOf("{", cursor);
    if (open < 0) {
      parts.push({ kind: "text", text: safe.slice(cursor) });
      break;
    }
    const close = safe.indexOf("}", open + 1);
    if (close < 0) {
      parts.push({ kind: "text", text: safe.slice(cursor) });
      break;
    }
    if (open > cursor) parts.push({ kind: "text", text: safe.slice(cursor, open) });
    const name = safe.slice(open + 1, close).trim();
    if (name.length > 0 && name.length <= 48 && !name.includes(" ")) {
      parts.push({ kind: "var", name, index: varIndex++ });
    } else {
      parts.push({ kind: "text", text: safe.slice(open, close + 1) });
    }
    cursor = close + 1;
  }
  return parts;
}

export function extractUniqueVariables(parts: readonly PromptTokenPart[]): string[] {
  const seen = new Set<string>();
  const list: string[] = [];
  for (const part of parts) {
    if (part.kind === "var" && !seen.has(part.name)) {
      seen.add(part.name);
      list.push(part.name);
    }
  }
  return list;
}

function collectTemplateDefaults(tpl: PromptTemplate): Record<string, string> {
  const map: Record<string, string> = Object.create(null);
  if (!tpl.variables) return map;
  for (const [k, meta] of Object.entries(tpl.variables)) {
    if (meta.default) map[k] = meta.default;
  }
  return map;
}

export function buildDefaultVariableMap(
  templates: readonly PromptTemplate[],
): Record<string, Record<string, string>> {
  const result: Record<string, Record<string, string>> = Object.create(null);
  for (const tpl of templates) {
    result[tpl.id] = collectTemplateDefaults(tpl);
  }
  return result;
}

export function assemblePrompt(
  parts: readonly PromptTokenPart[],
  values: Record<string, string>,
): string {
  return parts
    .map((part) => {
      if (part.kind === "text") return part.text;
      const val = Object.hasOwn(values, part.name) ? values[part.name] : "";
      return val && val.trim().length > 0 ? val : `{${part.name}}`;
    })
    .join("");
}

export function estimateTokens(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return Math.max(1, Math.round(trimmed.length / 4));
}
const CategoryPill = ({ label, tone }: { label: string; tone?: PromptCategoryTone }) => {
  const color = CATEGORY_TONE_VAR[tone ?? "blue"];
  return (
    <span
      style={{ backgroundColor: `color-mix(in srgb, ${color} 15%, transparent)` }}
      className="inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-foreground"
    >
      <span
        aria-hidden="true"
        style={{ backgroundColor: color }}
        className="size-1.5 rounded-full"
      />
      <span>{label}</span>
    </span>
  );
};

interface SidebarProps {
  title: string;
  templates: readonly PromptTemplate[];
  filtered: readonly PromptTemplate[];
  activeId: string;
  query: string;
  layoutId: string;
  reducedMotion: boolean;
  onQueryChange: (q: string) => void;
  onSelect: (id: string) => void;
}

const SidebarTemplateRow = ({
  tpl,
  active,
  layoutId,
  reducedMotion,
  onSelect,
}: {
  tpl: PromptTemplate;
  active: boolean;
  layoutId: string;
  reducedMotion: boolean;
  onSelect: (id: string) => void;
}) => (
  <li className="relative">
    <button
      type="button"
      aria-pressed={active}
      onClick={() => onSelect(tpl.id)}
      className={cn(
        "relative flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-ring",
        active
          ? "font-medium text-foreground"
          : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
      )}
    >
      {active && (
        <motion.span
          layoutId={reducedMotion ? undefined : layoutId}
          transition={
            reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 36 }
          }
          className="absolute inset-0 rounded-lg bg-accent"
        />
      )}
      <span className="relative z-10 truncate">{tpl.title}</span>
      {tpl.category && (
        <span className="relative z-10 shrink-0">
          <CategoryPill label={tpl.category} tone={tpl.tone} />
        </span>
      )}
    </button>
  </li>
);

const PromptSidebar = (p: SidebarProps) => (
  <div className="grid grid-cols-1 min-w-0 content-start gap-2.5 border-b border-border/70 p-3.5 @min-[33rem]/pl:border-r @min-[33rem]/pl:border-b-0">
    <div className="flex items-center gap-1.5">
      <p className="font-semibold text-foreground">{p.title}</p>
      <span className="text-xs text-muted-foreground">{p.templates.length}</span>
    </div>
    <div className="relative flex items-center">
      <Search
        className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground"
        aria-hidden="true"
      />
      <input
        type="text"
        value={p.query}
        onChange={(e) => p.onQueryChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape" && p.query) p.onQueryChange("");
        }}
        placeholder="搜索模板…"
        aria-label="搜索提示词模板"
        className="h-7 w-full min-w-0 rounded-lg border border-border/80 bg-muted/40 pr-2.5 pl-8 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-(--ui-trail) focus:bg-card"
      />
    </div>
    <ul className="m-0 grid list-none gap-1 p-0">
      {p.filtered.map((tpl) => (
        <SidebarTemplateRow
          key={tpl.id}
          tpl={tpl}
          active={tpl.id === p.activeId}
          layoutId={p.layoutId}
          reducedMotion={p.reducedMotion}
          onSelect={p.onSelect}
        />
      ))}
      {p.filtered.length === 0 && (
        <li className="px-2 py-4 text-center text-xs text-muted-foreground">未找到匹配模板</li>
      )}
    </ul>
  </div>
);

const PromptPreviewBox = ({
  parts,
  values,
  focusedVar,
}: {
  parts: readonly PromptTokenPart[];
  values: Record<string, string>;
  focusedVar: string | null;
}) => (
  <div className="rounded-xl border border-border/75 bg-muted/40 p-3">
    <p className="mb-1.5 text-[11px] font-medium tracking-[0.04em] uppercase text-muted-foreground group-data-[surface=classic]/pl:normal-case group-data-[surface=classic]/pl:tracking-normal">
      预览
    </p>
    <p data-slot="prompt-library-preview" className="m-0 leading-relaxed text-muted-foreground">
      {parts.map((part, idx) => {
        if (part.kind === "text") return <span key={`pt-${idx}`}>{part.text}</span>;
        const val = Object.hasOwn(values, part.name) ? (values[part.name] ?? "").trim() : "";
        const hi = focusedVar === part.name;
        return val ? (
          <strong
            key={`pv-${idx}`}
            className={cn(
              "rounded px-0.5 font-semibold text-foreground transition-colors",
              hi && "bg-(--ui-trail)/18",
            )}
          >
            {val}
          </strong>
        ) : (
          <span
            key={`pv-${idx}`}
            className={cn(
              "rounded px-0.5 text-muted-foreground",
              hi && "bg-(--ui-trail)/18 text-foreground",
            )}
          >{`{${part.name}}`}</span>
        );
      })}
    </p>
  </div>
);

const InlineVarSlot = ({
  name,
  val,
  description,
  onChange,
  onFocus,
  onBlur,
}: {
  name: string;
  val: string;
  description?: string;
  onChange: (next: string) => void;
  onFocus: () => void;
  onBlur: () => void;
}) => (
  <span className="mx-0.5 inline-grid max-w-full align-baseline">
    <span
      aria-hidden="true"
      className="invisible col-start-1 row-start-1 whitespace-pre px-2 py-0.5 text-[13px] font-medium"
    >
      {val || name}
    </span>
    <input
      type="text"
      size={1}
      value={val}
      placeholder={name}
      aria-label={description ?? name}
      data-filled={val.trim().length > 0 ? "true" : "false"}
      onChange={(e) => onChange(e.target.value)}
      onFocus={onFocus}
      onBlur={onBlur}
      className={cn(plInlineInput, "min-w-0")}
    />
  </span>
);

interface EditorPaneProps {
  template: PromptTemplate;
  parts: readonly PromptTokenPart[];
  variables: readonly string[];
  values: Record<string, string>;
  filledCount: number;
  focusedVar: string | null;
  reducedMotion: boolean;
  onChangeVar: (name: string, next: string) => void;
  onFocusVar: (name: string) => void;
  onBlurVar: () => void;
}

const PromptEditorHeader = ({
  template,
  variables,
  values,
  filledCount,
}: {
  template: PromptTemplate;
  variables: readonly string[];
  values: Record<string, string>;
  filledCount: number;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2">
    <p className="truncate font-semibold text-foreground">{template.title}</p>
    <div className="flex items-center gap-2">
      {template.category && <CategoryPill label={template.category} tone={template.tone} />}
      <span className="inline-flex items-center gap-1" aria-hidden="true">
        {variables.map((name) => {
          const filled = Boolean(Object.hasOwn(values, name) && values[name]?.trim());
          return (
            <span
              key={name}
              className={cn("size-1.5 rounded-[2px]", filled ? "bg-(--ui-trail)" : "bg-border")}
            />
          );
        })}
      </span>
      <span className="text-xs text-muted-foreground">
        {filledCount} / {variables.length} 已填写
      </span>
    </div>
  </div>
);

const PromptEditorPane = (p: EditorPaneProps) => (
  <AnimatePresence mode="wait" initial={false}>
    <motion.div
      key={p.template.id}
      initial={p.reducedMotion ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={p.reducedMotion ? undefined : { opacity: 0, y: -4 }}
      transition={p.reducedMotion ? { duration: 0 } : { duration: 0.16, ease: "easeOut" }}
      className="grid grid-cols-1 min-w-0 content-start gap-3.5 p-4"
    >
      <PromptEditorHeader
        template={p.template}
        variables={p.variables}
        values={p.values}
        filledCount={p.filledCount}
      />
      <div className="leading-[2.15] text-foreground">
        {p.parts.map((part, idx) => {
          if (part.kind === "text") return <span key={`t-${idx}`}>{part.text}</span>;
          const val = Object.hasOwn(p.values, part.name) ? (p.values[part.name] ?? "") : "";
          return (
            <InlineVarSlot
              key={`v-${part.name}-${part.index}`}
              name={part.name}
              val={val}
              description={p.template.variables?.[part.name]?.description}
              onChange={(next) => p.onChangeVar(part.name, next)}
              onFocus={() => p.onFocusVar(part.name)}
              onBlur={p.onBlurVar}
            />
          );
        })}
      </div>
      <PromptPreviewBox parts={p.parts} values={p.values} focusedVar={p.focusedVar} />
    </motion.div>
  </AnimatePresence>
);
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
