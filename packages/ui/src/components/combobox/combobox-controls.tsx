"use client";

import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { cn } from "@matt-ui/utils";
import { ChevronDown, Search, X } from "lucide-react";
import type { KeyboardEvent, ReactNode } from "react";
import { ComboboxAvatar, ComboboxDotIndicator } from "./combobox-items.js";
import type { ComboboxLabels, ComboboxOption, ComboboxSurface } from "./combobox.types.js";

const ACTION_BTN_CLASSES =
  "inline-flex size-5.5 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring";

export const ComboboxLabel = ({ htmlFor, label }: { htmlFor: string; label?: string }) =>
  label ? (
    <label htmlFor={htmlFor} className="text-[13px] font-medium tracking-tight text-foreground">
      {label}
    </label>
  ) : null;

export const ComboboxFeedback = ({
  id,
  hint,
  error,
}: {
  id: string;
  hint?: string;
  error?: string;
}) => {
  if (error) {
    return (
      <p id={id} role="alert" className="m-0 text-xs text-destructive">
        {error}
      </p>
    );
  }
  if (hint) {
    return (
      <p id={id} className="m-0 text-xs text-muted-foreground">
        {hint}
      </p>
    );
  }
  return null;
};

const LeadingIcon = ({
  prefix,
  showSearchIcon,
}: {
  prefix?: ReactNode;
  showSearchIcon: boolean;
}) => {
  if (prefix) {
    return (
      <span aria-hidden="true" className="inline-flex shrink-0 text-muted-foreground">
        {prefix}
      </span>
    );
  }
  if (showSearchIcon) {
    return <Search aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />;
  }
  return null;
};

export interface ControlCommonProps {
  id: string;
  ariaLabel?: string;
  describedBy?: string;
  placeholder: string;
  groupClassName: string;
  prefix?: ReactNode;
  showSearchIcon: boolean;
  clearable: boolean;
  invalid: boolean;
  labels: ComboboxLabels;
  onKeyDown?: (e: KeyboardEvent<HTMLInputElement>) => void;
}

export const SingleControl = ({ labels, ...p }: ControlCommonProps) => (
  <BaseCombobox.InputGroup className={p.groupClassName}>
    <LeadingIcon prefix={p.prefix} showSearchIcon={p.showSearchIcon} />
    <BaseCombobox.Input
      id={p.id}
      aria-label={p.ariaLabel}
      aria-describedby={p.describedBy}
      aria-invalid={p.invalid ? true : undefined}
      onKeyDown={p.onKeyDown}
      placeholder={p.placeholder}
      className="h-full w-full min-w-0 appearance-none border-0 bg-transparent p-0 text-sm text-foreground outline-none placeholder:text-muted-foreground"
    />
    {p.clearable ? (
      <BaseCombobox.Clear aria-label={labels.clear} className={ACTION_BTN_CLASSES}>
        <X aria-hidden="true" className="size-3.5" />
      </BaseCombobox.Clear>
    ) : null}
    <BaseCombobox.Trigger aria-label={labels.toggle} className={ACTION_BTN_CLASSES}>
      <ChevronDown
        aria-hidden="true"
        className="size-3.5 transition-transform duration-(--ui-duration-normal) ease-[cubic-bezier(0.34,1.56,0.64,1)] group-data-popup-open:rotate-180"
      />
    </BaseCombobox.Trigger>
  </BaseCombobox.InputGroup>
);

const SelectedChip = ({
  item,
  surface,
  labels,
}: {
  item: ComboboxOption;
  surface: ComboboxSurface;
  labels: ComboboxLabels;
}) => (
  <BaseCombobox.Chip
    className={cn(
      "inline-flex max-w-40 min-w-0 items-center gap-1.5 text-xs font-medium text-foreground",
      surface === "classic"
        ? "h-7 rounded-lg border border-solid border-border bg-card py-0.5 pr-1.5 pl-1.5 shadow-2xs"
        : surface === "clean"
          ? "h-6 rounded-md border-0 bg-muted/80 py-0.5 pr-1 pl-1.5"
          : "rounded-md border border-solid border-border/80 bg-secondary/75 py-0.5 pr-1 pl-1.5 leading-4 dark:border-white/10 dark:bg-white/8",
    )}
  >
    {item.avatar ? (
      <ComboboxAvatar avatar={item.avatar} label={item.label} sizeClass="size-4 text-[8.5px]" />
    ) : (
      <ComboboxDotIndicator color={item.color} dot={item.dot} />
    )}
    <span className="truncate">{item.label}</span>
    <BaseCombobox.ChipRemove
      aria-label={labels.removeTag(item.label)}
      className="inline-flex size-3.5 shrink-0 cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
    >
      <X aria-hidden="true" className="size-2.5" />
    </BaseCombobox.ChipRemove>
  </BaseCombobox.Chip>
);

export interface MultiChipsControlProps extends ControlCommonProps {
  surface: ComboboxSurface;
  maxVisibleTags?: number;
  onAnchorMount: (el: HTMLDivElement | null) => void;
}

const ChipsValueList = ({
  selected,
  surface,
  maxVisibleTags,
  labels,
  inputProps,
}: {
  selected: ComboboxOption[];
  surface: ComboboxSurface;
  maxVisibleTags?: number;
  labels: ComboboxLabels;
  inputProps: {
    id: string;
    ariaLabel?: string;
    describedBy?: string;
    invalid: boolean;
    placeholder: string;
    onKeyDown?: (e: KeyboardEvent<HTMLInputElement>) => void;
  };
}) => {
  const limit = maxVisibleTags ?? selected.length;
  const visible = selected.slice(0, limit);
  const hiddenCount = Math.max(0, selected.length - visible.length);
  return (
    <>
      {visible.map((item) => (
        <SelectedChip item={item} key={item.value} surface={surface} labels={labels} />
      ))}
      {hiddenCount > 0 ? (
        <span
          className="inline-flex h-6 shrink-0 items-center rounded-md bg-muted px-1.5 text-xs font-medium tabular-nums text-muted-foreground"
          title={labels.hiddenTags(hiddenCount)}
        >
          +{hiddenCount}
        </span>
      ) : null}
      <BaseCombobox.Input
        id={inputProps.id}
        aria-label={inputProps.ariaLabel}
        aria-describedby={inputProps.describedBy}
        aria-invalid={inputProps.invalid ? true : undefined}
        onKeyDown={inputProps.onKeyDown}
        placeholder={selected.length === 0 ? inputProps.placeholder : ""}
        size={1}
        className="min-w-10 flex-1 appearance-none border-0 bg-transparent p-0 text-sm text-foreground outline-none placeholder:text-muted-foreground"
      />
    </>
  );
};

export const MultiChipsControl = ({
  id,
  ariaLabel,
  describedBy,
  placeholder,
  groupClassName,
  prefix,
  showSearchIcon,
  clearable,
  invalid,
  surface,
  maxVisibleTags,
  labels,
  onKeyDown,
  onAnchorMount,
}: MultiChipsControlProps) => (
  <BaseCombobox.Chips
    ref={onAnchorMount}
    className={cn(
      groupClassName,
      surface === "clean" ? "flex-wrap @min-[24rem]/cbx-field:flex-nowrap" : "flex-wrap",
    )}
  >
    <LeadingIcon prefix={prefix} showSearchIcon={showSearchIcon} />
    <BaseCombobox.Value>
      {(selected: ComboboxOption[]) => (
        <ChipsValueList
          inputProps={{ id, ariaLabel, describedBy, invalid, placeholder, onKeyDown }}
          maxVisibleTags={maxVisibleTags}
          labels={labels}
          selected={selected}
          surface={surface}
        />
      )}
    </BaseCombobox.Value>
    {clearable ? (
      <BaseCombobox.Clear aria-label={labels.clear} className={ACTION_BTN_CLASSES}>
        <X aria-hidden="true" className="size-3.5" />
      </BaseCombobox.Clear>
    ) : null}
    <BaseCombobox.Trigger aria-label={labels.toggle} className={ACTION_BTN_CLASSES}>
      <ChevronDown
        aria-hidden="true"
        className="size-3.5 transition-transform duration-(--ui-duration-normal) ease-[cubic-bezier(0.34,1.56,0.64,1)] group-data-popup-open:rotate-180"
      />
    </BaseCombobox.Trigger>
  </BaseCombobox.Chips>
);
