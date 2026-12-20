"use client";

/**
 * Select 的弹性下拉面板：极简磨砂浮层、分组标题、单选勾选与多选复选指示。
 */
import { Select as BaseSelect } from "@base-ui/react/select";
import { Check } from "lucide-react";
import type { ReactNode } from "react";
import type {
  SelectDot,
  SelectLabels,
  SelectOption,
  SelectRadius,
  SelectTone,
} from "./select.types.js";
import {
  selectCheckVariants,
  selectDotVariants,
  selectItemVariants,
  selectMultiBoxVariants,
  selectPopupVariants,
} from "./select.variants.js";

export const OptionDot = ({ dot }: { dot?: SelectDot }) => {
  if (!dot) return null;
  return <span aria-hidden="true" className={selectDotVariants({ dot })} />;
};

const OptionLeading = ({
  option,
  multiple,
  tone,
}: {
  option: SelectOption;
  multiple: boolean;
  tone: SelectTone;
}) => (
  <>
    {multiple && (
      <span aria-hidden="true" className={selectMultiBoxVariants({ tone })}>
        <BaseSelect.ItemIndicator className="inline-flex items-center justify-center">
          <Check aria-hidden="true" className="size-2.5 stroke-[2.75]" />
        </BaseSelect.ItemIndicator>
      </span>
    )}
    {option.icon ? (
      <span
        aria-hidden="true"
        className="inline-flex size-4 shrink-0 items-center justify-center text-muted-foreground transition-colors group-data-highlighted/item:text-foreground group-data-selected/item:text-current"
      >
        {option.icon}
      </span>
    ) : (
      <OptionDot dot={option.dot} />
    )}
  </>
);

const OptionRow = ({
  option,
  tone,
  multiple,
}: {
  option: SelectOption;
  tone: SelectTone;
  multiple: boolean;
}) => (
  <BaseSelect.Item
    value={option.value}
    disabled={option.disabled}
    className={selectItemVariants({ tone })}
  >
    <span className="flex min-w-0 flex-1 items-center gap-2">
      <OptionLeading option={option} multiple={multiple} tone={tone} />
      <span className="flex min-w-0 flex-col">
        <span className="flex min-w-0 items-center gap-1.5">
          {option.icon && <OptionDot dot={option.dot} />}
          <BaseSelect.ItemText className="truncate font-medium">{option.label}</BaseSelect.ItemText>
        </span>
        {option.description && (
          <span className="truncate text-xs text-muted-foreground">{option.description}</span>
        )}
      </span>
    </span>
    <span className="flex shrink-0 items-center gap-2">
      {option.badge && (
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {option.badge}
        </span>
      )}
      {!multiple && (
        <BaseSelect.ItemIndicator className={selectCheckVariants({ tone })}>
          <Check aria-hidden="true" className="size-3.5 stroke-[2.25]" />
        </BaseSelect.ItemIndicator>
      )}
    </span>
  </BaseSelect.Item>
);

interface OptionBucket {
  group?: string;
  items: SelectOption[];
}

const groupOptions = (options: SelectOption[]): OptionBucket[] => {
  const buckets: OptionBucket[] = [];
  const byName = new Map<string, OptionBucket>();
  for (const option of options) {
    const key = option.group ?? "__ungrouped__";
    let bucket = byName.get(key);
    if (!bucket) {
      bucket = { group: option.group, items: [] };
      byName.set(key, bucket);
      buckets.push(bucket);
    }
    bucket.items.push(option);
  }
  return buckets;
};

const OptionListContent = ({
  options,
  tone,
  multiple,
}: {
  options: SelectOption[];
  tone: SelectTone;
  multiple: boolean;
}) => {
  if (!options.some((option) => Boolean(option.group))) {
    return (
      <>
        {options.map((option) => (
          <OptionRow key={option.value} option={option} tone={tone} multiple={multiple} />
        ))}
      </>
    );
  }

  return (
    <>
      {groupOptions(options).map((bucket, index) => (
        <BaseSelect.Group key={bucket.group ?? `group-${index}`}>
          {index > 0 && <BaseSelect.Separator className="mx-1 my-1 h-px bg-border/65" />}
          {bucket.group && (
            <BaseSelect.GroupLabel className="px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
              {bucket.group}
            </BaseSelect.GroupLabel>
          )}
          {bucket.items.map((option) => (
            <OptionRow key={option.value} option={option} tone={tone} multiple={multiple} />
          ))}
        </BaseSelect.Group>
      ))}
    </>
  );
};

const MultiSelectionFooter = ({
  count,
  labels,
  onClear,
}: {
  count: number;
  labels: SelectLabels;
  onClear: () => void;
}) => (
  <div
    data-slot="select-selection-footer"
    className="flex items-center justify-between border-t border-solid border-border/65 px-2.5 py-1.5 text-[11px] text-muted-foreground"
  >
    <span className="tabular-nums">{labels.selectedCount(count)}</span>
    <button
      type="button"
      onClick={onClear}
      className="cursor-pointer rounded-md border-0 bg-transparent px-1.5 py-0.5 text-[11px] font-medium text-foreground transition-colors hover:bg-accent"
    >
      {labels.clearAll}
    </button>
  </div>
);

export interface SelectDropdownProps {
  options: SelectOption[];
  radius: SelectRadius;
  tone: SelectTone;
  motion: "standard" | "spring";
  multiple: boolean;
  selectedCount: number;
  labels: SelectLabels;
  emptyState?: ReactNode;
  onClearAll?: () => void;
  popupHeader?: ReactNode;
  popupFooter?: ReactNode;
}

/** 面板底栏：自定义 popupFooter 优先，否则多选且有选中项时显示计数与清空 */
const DropdownFooter = ({
  popupFooter,
  multiple,
  selectedCount,
  labels,
  onClearAll,
}: Pick<
  SelectDropdownProps,
  "popupFooter" | "multiple" | "selectedCount" | "labels" | "onClearAll"
>) => {
  if (popupFooter) {
    return (
      <div className="border-t border-solid border-border/65 px-3 py-1.5 text-[11px] text-muted-foreground">
        {popupFooter}
      </div>
    );
  }
  if (!multiple || selectedCount === 0 || !onClearAll) return null;
  return <MultiSelectionFooter count={selectedCount} labels={labels} onClear={onClearAll} />;
};

export const SelectDropdown = ({
  options,
  radius,
  tone,
  motion,
  multiple,
  selectedCount,
  labels,
  emptyState,
  onClearAll,
  popupHeader,
  popupFooter,
}: SelectDropdownProps) => (
  <BaseSelect.Portal>
    <BaseSelect.Positioner
      side="bottom"
      align="start"
      sideOffset={6}
      alignItemWithTrigger={false}
      className="z-(--ui-z-popover) outline-none"
    >
      <BaseSelect.Popup className={selectPopupVariants({ radius, motion })}>
        {popupHeader && (
          <div className="border-b border-solid border-border/65 px-3 py-1.5 text-[11px] font-medium text-muted-foreground">
            {popupHeader}
          </div>
        )}
        <BaseSelect.List className="max-h-64 overflow-y-auto p-1 outline-none">
          {options.length > 0 ? (
            <OptionListContent options={options} tone={tone} multiple={multiple} />
          ) : (
            <div
              data-slot="select-empty"
              className="px-2.5 py-3 text-center text-xs text-muted-foreground"
            >
              {emptyState ?? labels.empty}
            </div>
          )}
        </BaseSelect.List>
        <DropdownFooter
          popupFooter={popupFooter}
          multiple={multiple}
          selectedCount={selectedCount}
          labels={labels}
          onClearAll={onClearAll}
        />
      </BaseSelect.Popup>
    </BaseSelect.Positioner>
  </BaseSelect.Portal>
);
