"use client";

import { Cpu, Globe, Search, Sparkles } from "lucide-react";
import { useId, type FormEvent } from "react";
import type {
  PromptExplorerModelOption,
  PromptExplorerRegionOption,
  PromptExplorerScreenLabels,
} from "./prompt-explorer-screen.types.js";
import {
  promptExplorerHeroClass,
  promptExplorerInputClass,
  promptExplorerPrimaryBtnClass,
  promptExplorerSelectClass,
} from "./prompt-explorer-screen.variants.js";

interface PromptExplorerFilterSelectProps {
  id: string;
  label: string;
  value: string;
  options: readonly { id: string; label: string }[];
  icon: "region" | "model";
  onChange: (value: string) => void;
}

const PromptExplorerFilterSelect = ({
  id,
  label,
  value,
  options,
  icon,
  onChange,
}: PromptExplorerFilterSelectProps) => {
  if (options.length === 0) return null;
  return (
    <div className="flex items-center gap-1.5">
      <label
        htmlFor={id}
        className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground"
      >
        {icon === "region" ? (
          <Globe className="size-3 shrink-0" aria-hidden="true" />
        ) : (
          <Cpu className="size-3 shrink-0" aria-hidden="true" />
        )}
        <span className="sr-only @[520px]:not-sr-only">{label}</span>
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={promptExplorerSelectClass}
      >
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
};

interface PromptExplorerSearchRowProps {
  query: string;
  labels: PromptExplorerScreenLabels;
  onQueryChange: (value: string) => void;
}

const PromptExplorerSearchRow = ({
  query,
  labels,
  onQueryChange,
}: PromptExplorerSearchRowProps) => {
  const inputId = useId();
  return (
    <div className="relative min-w-0 flex-1 px-1 pt-0.5">
      <label htmlFor={inputId} className="sr-only">
        {labels.searchInputLabel}
      </label>
      <Search
        className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <input
        id={inputId}
        type="search"
        value={query}
        placeholder={labels.searchInputPlaceholder}
        onChange={(event) => onQueryChange(event.target.value)}
        className={promptExplorerInputClass}
      />
    </div>
  );
};

interface PromptExplorerSearchFormProps {
  query: string;
  regions: readonly PromptExplorerRegionOption[];
  models: readonly PromptExplorerModelOption[];
  selectedRegion: string;
  selectedModel: string;
  labels: PromptExplorerScreenLabels;
  onQueryChange: (value: string) => void;
  onRegionChange: (regionId: string) => void;
  onModelChange: (modelId: string) => void;
  onAnalyze: () => void;
}

const PromptExplorerSearchForm = (props: PromptExplorerSearchFormProps) => {
  const regionId = useId();
  const modelId = useId();
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    props.onAnalyze();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full max-w-[600px] flex-col overflow-hidden rounded-[10px] bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_12px_32px_-12px_rgba(0,0,0,0.08)]"
    >
      <PromptExplorerSearchRow
        query={props.query}
        labels={props.labels}
        onQueryChange={props.onQueryChange}
      />
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/50 bg-secondary/35 px-3 py-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <PromptExplorerFilterSelect
            id={regionId}
            label={props.labels.regionFilterLabel}
            value={props.selectedRegion}
            options={props.regions}
            icon="region"
            onChange={props.onRegionChange}
          />
          <PromptExplorerFilterSelect
            id={modelId}
            label={props.labels.modelFilterLabel}
            value={props.selectedModel}
            options={props.models}
            icon="model"
            onChange={props.onModelChange}
          />
        </div>
        <button
          type="submit"
          data-slot="prompt-explorer-analyze"
          className={promptExplorerPrimaryBtnClass}
        >
          <Sparkles className="size-3" aria-hidden="true" />
          {props.labels.analyzeAction}
        </button>
      </div>
    </form>
  );
};

export interface PromptExplorerHeroProps extends PromptExplorerSearchFormProps {
  title?: string;
  subtitle?: string;
  badge?: string;
}

export const PromptExplorerHero = ({
  title,
  subtitle,
  badge,
  ...formProps
}: PromptExplorerHeroProps) => (
  <header data-slot="prompt-explorer-hero" className={promptExplorerHeroClass}>
    <div className="mx-auto flex w-full max-w-[640px] flex-col items-center gap-5">
      <div className="flex w-full max-w-[520px] flex-col items-center gap-2 text-center">
        <span className="inline-flex w-fit items-center gap-1.5 rounded-[5px] bg-card px-2 py-0.5 text-[11px] font-medium text-info shadow-[0_0_0_0.5px_var(--ui-border)]">
          <Sparkles className="size-3" aria-hidden="true" />
          {badge ?? formProps.labels.defaultBadge}
        </span>
        <h2 className="m-0 text-xl font-semibold tracking-tight text-foreground @[640px]:text-2xl">
          {title ?? formProps.labels.defaultTitle}
        </h2>
        <p className="m-0 text-xs leading-relaxed text-muted-foreground">
          {subtitle ?? formProps.labels.defaultSubtitle}
        </p>
      </div>
      <PromptExplorerSearchForm {...formProps} />
    </div>
  </header>
);
