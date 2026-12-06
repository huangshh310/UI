"use client";

/** Select 的受控值状态与触发器内值显示组件。 */
import { useState, type ReactNode } from "react";
import { OptionDot } from "./select-dropdown.js";
import type { SelectMultipleProps, SelectOption, SelectSingleProps } from "./select.types.js";

export const useSingleValue = (props: SelectSingleProps) => {
  const isControlled = props.value !== undefined;
  const [internal, setInternal] = useState<string | null>(props.defaultValue ?? null);
  const current = isControlled ? props.value : internal;

  const update = (next: string | null) => {
    if (!isControlled) setInternal(next);
    props.onValueChange?.(next);
  };

  return { current: current ?? null, update };
};

export const useMultipleValue = (props: SelectMultipleProps) => {
  const isControlled = props.value !== undefined;
  const [internal, setInternal] = useState<string[]>(props.defaultValue ?? []);
  const current = isControlled ? props.value : internal;

  const update = (next: string[]) => {
    if (!isControlled) setInternal(next);
    props.onValueChange?.(next);
  };

  return { current: current ?? [], update };
};

export const PlaceholderView = ({
  placeholder,
  prefix,
}: {
  placeholder: string;
  prefix?: ReactNode;
}) => (
  <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
    {prefix && (
      <span aria-hidden="true" className="inline-flex shrink-0 text-muted-foreground/80">
        {prefix}
      </span>
    )}
    <span className="truncate">{placeholder}</span>
  </span>
);

export const SingleValueView = ({
  option,
  showDescription,
}: {
  option: SelectOption;
  showDescription: boolean;
}) => (
  <span className="flex min-w-0 items-center gap-2">
    {option.icon ? (
      <span aria-hidden="true" className="inline-flex shrink-0 items-center text-muted-foreground">
        {option.icon}
      </span>
    ) : (
      <OptionDot dot={option.dot} />
    )}
    <span className="flex min-w-0 flex-col text-left">
      <span className="flex min-w-0 items-center gap-1.5">
        {option.icon && <OptionDot dot={option.dot} />}
        <span className="truncate font-medium text-foreground">{option.label}</span>
        {option.badge && (
          <span className="shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">
            {option.badge}
          </span>
        )}
      </span>
      {showDescription && option.description && (
        <span className="truncate text-[11px] leading-tight text-muted-foreground">
          {option.description}
        </span>
      )}
    </span>
  </span>
);

export const MultipleValueView = ({
  selected,
  optionMap,
  placeholder,
  prefix,
  maxTagCount,
}: {
  selected: string[];
  optionMap: Map<string, SelectOption>;
  placeholder: string;
  prefix?: ReactNode;
  maxTagCount: number;
}) => {
  if (selected.length === 0) {
    return <PlaceholderView placeholder={placeholder} prefix={prefix} />;
  }
  const visible = selected.slice(0, maxTagCount);
  const overflow = selected.length - visible.length;

  return (
    <span className="flex min-w-0 flex-wrap items-center gap-1">
      {visible.map((item) => {
        const option = optionMap.get(item);
        return (
          <span
            key={item}
            className="inline-flex max-w-36 items-center gap-1 rounded-md border border-solid border-border/80 bg-secondary/75 px-1.5 py-0.5 text-xs leading-4 font-medium text-foreground dark:border-white/10 dark:bg-white/8"
          >
            {option?.dot && <OptionDot dot={option.dot} />}
            <span className="truncate">{option?.label ?? item}</span>
          </span>
        );
      })}
      {overflow > 0 && (
        <span className="inline-flex shrink-0 items-center rounded-md bg-secondary/75 px-1.5 py-0.5 font-mono text-[11px] leading-4 font-medium text-muted-foreground tabular-nums">
          +{overflow}
        </span>
      )}
    </span>
  );
};
