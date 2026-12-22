"use client";

import { cn } from "@matt-ui/utils";
import { Search } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import {
  CATEGORY_TONE_VAR,
  type PromptLibraryView,
  type PromptTokenPart,
} from "./prompt-library.model.js";
import type { PromptCategoryTone, PromptTemplate } from "./prompt-library.types.js";
import { plInlineInput } from "./prompt-library.variants.js";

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
  titleId: string;
  title: ReactNode;
  templates: readonly PromptTemplate[];
  filtered: readonly PromptTemplate[];
  activeId: string;
  query: string;
  layoutId: string;
  view: PromptLibraryView;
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
  <li data-slot="prompt-library-item" className="relative">
    <button
      type="button"
      aria-pressed={active}
      onClick={() => onSelect(tpl.id)}
      className={cn(
        "relative flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring",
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

export const PromptSidebar = (p: SidebarProps) => (
  <div
    data-slot="prompt-library-sidebar"
    className="grid min-w-0 grid-cols-1 content-start gap-2.5 border-b border-border/70 p-3.5 @min-[33rem]/pl:border-r @min-[33rem]/pl:border-b-0"
  >
    <div className="flex items-center gap-1.5">
      <p id={p.titleId} className="font-semibold text-foreground">
        {p.title}
      </p>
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
        placeholder={p.view.labels.searchPlaceholder}
        aria-label={p.view.labels.searchAria}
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
          reducedMotion={p.view.reducedMotion}
          onSelect={p.onSelect}
        />
      ))}
      {p.filtered.length === 0 && (
        <li className="px-2 py-4 text-center text-xs text-muted-foreground">
          {p.view.labels.noMatches}
        </li>
      )}
    </ul>
  </div>
);

const PromptPreviewBox = ({
  parts,
  values,
  focusedVar,
  previewLabel,
}: {
  parts: readonly PromptTokenPart[];
  values: Record<string, string>;
  focusedVar: string | null;
  previewLabel: string;
}) => (
  <div className="rounded-xl border border-border/75 bg-muted/40 p-3">
    <p className="mb-1.5 text-[11px] font-medium tracking-[0.04em] text-muted-foreground uppercase group-data-[surface=classic]/pl:tracking-normal group-data-[surface=classic]/pl:normal-case">
      {previewLabel}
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
      className="invisible col-start-1 row-start-1 px-2 py-0.5 text-[13px] font-medium whitespace-pre"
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
  view: PromptLibraryView;
  onChangeVar: (name: string, next: string) => void;
  onFocusVar: (name: string) => void;
  onBlurVar: () => void;
}

const PromptEditorHeader = ({
  template,
  variables,
  values,
  filledCount,
  view,
}: {
  template: PromptTemplate;
  variables: readonly string[];
  values: Record<string, string>;
  filledCount: number;
  view: PromptLibraryView;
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
        {view.labels.filledProgress(filledCount, variables.length)}
      </span>
    </div>
  </div>
);

export const PromptEditorPane = (p: EditorPaneProps) => (
  <AnimatePresence mode="wait" initial={false}>
    <motion.div
      key={p.template.id}
      data-slot="prompt-library-editor"
      initial={p.view.reducedMotion ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={p.view.reducedMotion ? undefined : { opacity: 0, y: -4 }}
      transition={p.view.reducedMotion ? { duration: 0 } : { duration: 0.16, ease: "easeOut" }}
      className="grid min-w-0 grid-cols-1 content-start gap-3.5 p-4"
    >
      <PromptEditorHeader
        template={p.template}
        variables={p.variables}
        values={p.values}
        filledCount={p.filledCount}
        view={p.view}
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
      <PromptPreviewBox
        parts={p.parts}
        values={p.values}
        focusedVar={p.focusedVar}
        previewLabel={p.view.labels.preview}
      />
    </motion.div>
  </AnimatePresence>
);
