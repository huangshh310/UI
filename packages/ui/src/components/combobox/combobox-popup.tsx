"use client";

import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { cn } from "@matt-ui/utils";
import { LoaderCircle, Plus } from "lucide-react";
import { ComboboxOptionItem } from "./combobox-items.js";
import type { ComboboxOptionGroup } from "./combobox.helpers.js";
import type {
  ComboboxLabels,
  ComboboxOption,
  ComboboxRadius,
  ComboboxSurface,
} from "./combobox.types.js";
import { comboboxPopupVariants } from "./combobox.variants.js";

const CreateOptionButton = ({
  label,
  surface,
  onCreate,
}: {
  label: string;
  surface: ComboboxSurface;
  onCreate: () => void;
}) => (
  <div className="border-t border-border/60 p-1">
    <button
      className={cn(
        "m-0 flex w-full cursor-pointer appearance-none items-center gap-2 border-0 bg-transparent text-left font-sans text-[13px] font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
        surface === "classic"
          ? "min-h-9 rounded-[9px] px-2.5 py-1.5"
          : "min-h-8 rounded-md px-2 py-1",
      )}
      onClick={onCreate}
      onMouseDown={(e) => e.preventDefault()}
      type="button"
    >
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex shrink-0 items-center justify-center border border-border/80 bg-muted/70 text-muted-foreground",
          surface === "classic" ? "size-6 rounded-full" : "size-5 rounded-md",
        )}
      >
        <Plus className="size-3" />
      </span>
      <span className="truncate">{label}</span>
    </button>
  </div>
);

const PopupFooterBar = ({
  selectedCount,
  multiple,
  surface,
  labels,
}: {
  selectedCount: number;
  multiple: boolean;
  surface: ComboboxSurface;
  labels: ComboboxLabels;
}) => (
  <div
    className={cn(
      "flex items-center justify-between gap-2 px-3 py-1.5 text-[11px] text-muted-foreground",
      surface === "classic" ? "pt-2 pb-1" : "border-t border-border/65",
    )}
  >
    <span className="tabular-nums">{labels.selectedCount(selectedCount)}</span>
    <span className="hidden items-center gap-2 @min-[21rem]/cbx:inline-flex">
      <span className="inline-flex items-center gap-1">
        <kbd className="inline-flex h-4 min-w-4 items-center justify-center rounded border border-border/80 bg-card px-1 font-sans text-[10px]">
          ↑
        </kbd>
        <kbd className="inline-flex h-4 min-w-4 items-center justify-center rounded border border-border/80 bg-card px-1 font-sans text-[10px]">
          ↓
        </kbd>
        <span>{labels.navigateHint}</span>
      </span>
      <span className="inline-flex items-center gap-1">
        <kbd className="inline-flex h-4 min-w-4 items-center justify-center rounded border border-border/80 bg-card px-1 font-sans text-[10px]">
          ↵
        </kbd>
        <span>{multiple ? labels.toggleHint : labels.selectHint}</span>
      </span>
    </span>
  </div>
);

interface ListContentProps {
  grouped: boolean;
  query: string;
  multiple: boolean;
  surface: ComboboxSurface;
}

const GroupedList = ({ query, multiple, surface }: Omit<ListContentProps, "grouped">) => {
  const groupLabelCls =
    surface === "classic"
      ? "px-2.5 pt-2 pb-1 text-[11px] font-medium text-muted-foreground first:pt-1"
      : "px-2 pt-2 pb-1 text-[10px] font-medium tracking-wider uppercase text-muted-foreground first:pt-1";

  return (
    <BaseCombobox.List className="max-h-68 overflow-y-auto p-1 outline-none empty:hidden">
      {(group: ComboboxOptionGroup) => (
        <BaseCombobox.Group items={group.items} key={group.value || "__ungrouped__"}>
          {group.value ? (
            <BaseCombobox.GroupLabel className={groupLabelCls}>
              {group.value}
            </BaseCombobox.GroupLabel>
          ) : null}
          <BaseCombobox.Collection>
            {(item: ComboboxOption) => (
              <ComboboxOptionItem
                item={item}
                key={item.value}
                multiple={multiple}
                query={query}
                surface={surface}
              />
            )}
          </BaseCombobox.Collection>
        </BaseCombobox.Group>
      )}
    </BaseCombobox.List>
  );
};

const FlatList = ({ query, multiple, surface }: Omit<ListContentProps, "grouped">) => (
  <BaseCombobox.List className="max-h-68 overflow-y-auto p-1 outline-none empty:hidden">
    {(item: ComboboxOption) => (
      <ComboboxOptionItem
        item={item}
        key={item.value}
        multiple={multiple}
        query={query}
        surface={surface}
      />
    )}
  </BaseCombobox.List>
);

export interface ComboboxPopupProps {
  query: string;
  labels: ComboboxLabels;
  loading: boolean;
  radius: ComboboxRadius;
  surface: ComboboxSurface;
  multiple: boolean;
  grouped: boolean;
  selectedCount: number;
  showFooter: boolean;
  createActionLabel?: string | null;
  onCreateAction?: () => void;
  anchorEl?: HTMLDivElement | null;
}

const PopupBody = (p: ComboboxPopupProps) => (
  <>
    {p.loading ? (
      <BaseCombobox.Status className="flex items-center gap-2 px-3 py-2.5 text-xs text-muted-foreground">
        <LoaderCircle
          aria-hidden="true"
          className="size-3.5 animate-spin motion-reduce:animate-none"
        />
        {p.labels.loading}
      </BaseCombobox.Status>
    ) : null}
    <BaseCombobox.Empty className="px-3 py-5 text-center text-xs text-muted-foreground empty:hidden">
      {p.labels.empty}
    </BaseCombobox.Empty>
    {p.grouped ? (
      <GroupedList multiple={p.multiple} query={p.query} surface={p.surface} />
    ) : (
      <FlatList multiple={p.multiple} query={p.query} surface={p.surface} />
    )}
    {p.createActionLabel && p.onCreateAction ? (
      <CreateOptionButton
        label={p.createActionLabel}
        onCreate={p.onCreateAction}
        surface={p.surface}
      />
    ) : null}
  </>
);

export const ComboboxPopup = (p: ComboboxPopupProps) => (
  <BaseCombobox.Portal>
    <BaseCombobox.Positioner
      anchor={p.anchorEl ?? undefined}
      side="bottom"
      align="start"
      sideOffset={6}
      className="z-(--ui-z-popover) outline-none"
    >
      <BaseCombobox.Popup
        className={comboboxPopupVariants({ radius: p.radius, surface: p.surface })}
      >
        {p.surface === "classic" ? (
          <div className="overflow-hidden rounded-[14px] border border-solid border-border/75 bg-popover">
            <PopupBody {...p} />
          </div>
        ) : (
          <PopupBody {...p} />
        )}
        {p.showFooter ? (
          <PopupFooterBar
            multiple={p.multiple}
            selectedCount={p.selectedCount}
            surface={p.surface}
            labels={p.labels}
          />
        ) : null}
      </BaseCombobox.Popup>
    </BaseCombobox.Positioner>
  </BaseCombobox.Portal>
);
