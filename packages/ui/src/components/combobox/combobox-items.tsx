"use client";

import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { cn } from "@matt-ui/utils";
import { Check } from "lucide-react";
import { getComboboxInitials } from "./combobox.helpers.js";
import type { ComboboxDot, ComboboxOption, ComboboxSurface } from "./combobox.types.js";
import { comboboxDotVariants, comboboxItemVariants } from "./combobox.variants.js";

export const ComboboxDotIndicator = ({ dot, color }: { dot?: ComboboxDot; color?: string }) => {
  if (color) {
    return (
      <span
        aria-hidden="true"
        className="size-2 shrink-0 rounded-full"
        style={{ backgroundColor: color }}
      />
    );
  }
  if (!dot) return null;
  return <span aria-hidden="true" className={comboboxDotVariants({ dot })} />;
};

export const ComboboxAvatar = ({
  avatar,
  label,
  sizeClass = "size-5 text-[10px]",
}: {
  avatar: string | true;
  label: string;
  sizeClass?: string;
}) => {
  if (typeof avatar === "string") {
    return (
      <img alt="" className={cn("shrink-0 rounded-full object-cover", sizeClass)} src={avatar} />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-muted font-medium text-muted-foreground",
        sizeClass,
      )}
    >
      {getComboboxInitials(label)}
    </span>
  );
};

/** 高亮选项文本中与输入关键字匹配的子串 */
const HighlightMatch = ({ text, query }: { text: string; query: string }) => {
  const needle = query.trim();
  if (!needle) return <>{text}</>;
  const index = text.toLowerCase().indexOf(needle.toLowerCase());
  if (index === -1) return <>{text}</>;

  return (
    <>
      {text.slice(0, index)}
      <mark className="rounded bg-signal/15 px-0.5 font-medium text-foreground dark:bg-signal/25 dark:text-info">
        {text.slice(index, index + needle.length)}
      </mark>
      {text.slice(index + needle.length)}
    </>
  );
};

const OptionLeading = ({
  item,
  multiple,
  surface,
}: {
  item: ComboboxOption;
  multiple: boolean;
  surface: ComboboxSurface;
}) => {
  const avatarCls = surface === "classic" ? "size-6 text-[10.5px]" : "size-5 text-[9.5px]";
  return (
    <>
      {multiple && surface === "default" ? (
        <span
          aria-hidden="true"
          className="inline-flex size-4 shrink-0 items-center justify-center rounded-[5px] border border-solid border-border bg-transparent transition-colors duration-(--ui-duration-instant) group-data-selected/item:border-signal group-data-selected/item:bg-signal group-data-selected/item:text-signal-foreground"
        >
          <BaseCombobox.ItemIndicator className="inline-flex items-center justify-center">
            <Check aria-hidden="true" className="size-2.5 stroke-[2.75]" />
          </BaseCombobox.ItemIndicator>
        </span>
      ) : null}
      {item.avatar ? (
        <ComboboxAvatar avatar={item.avatar} label={item.label} sizeClass={avatarCls} />
      ) : item.icon ? (
        <span
          aria-hidden="true"
          className="inline-flex size-4 shrink-0 items-center justify-center text-muted-foreground group-data-highlighted/item:text-foreground"
        >
          {item.icon}
        </span>
      ) : (
        <ComboboxDotIndicator color={item.color} dot={item.dot} />
      )}
    </>
  );
};

const OptionTrailing = ({
  item,
  multiple,
  surface,
}: {
  item: ComboboxOption;
  multiple: boolean;
  surface: ComboboxSurface;
}) => {
  const showRightCheck = !multiple || surface !== "default";
  const checkColor = surface === "classic" ? "text-foreground dark:text-info" : "text-info";
  return (
    <span className="flex shrink-0 items-center gap-2">
      {item.badge ? (
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {item.badge}
        </span>
      ) : null}
      {showRightCheck ? (
        <BaseCombobox.ItemIndicator className={cn("inline-flex shrink-0", checkColor)}>
          <Check aria-hidden="true" className="size-3.5 stroke-[2.25]" />
        </BaseCombobox.ItemIndicator>
      ) : null}
    </span>
  );
};

export const ComboboxOptionItem = ({
  item,
  query,
  multiple,
  surface,
}: {
  item: ComboboxOption;
  query: string;
  multiple: boolean;
  surface: ComboboxSurface;
}) => (
  <BaseCombobox.Item
    value={item}
    disabled={item.disabled}
    className={comboboxItemVariants({ surface })}
  >
    <span className="flex min-w-0 flex-1 items-center gap-2">
      <OptionLeading item={item} multiple={multiple} surface={surface} />
      <span className="flex min-w-0 flex-col">
        <span className="flex min-w-0 items-baseline gap-2">
          <span className="truncate font-medium">
            <HighlightMatch text={item.label} query={query} />
          </span>
          {item.hint ? (
            <span className="truncate text-xs text-muted-foreground">
              <HighlightMatch text={item.hint} query={query} />
            </span>
          ) : null}
        </span>
        {item.description ? (
          <span className="truncate text-xs text-muted-foreground">{item.description}</span>
        ) : null}
      </span>
    </span>
    <OptionTrailing item={item} multiple={multiple} surface={surface} />
  </BaseCombobox.Item>
);
