"use client";

/**
 * SelectionActions 下拉子菜单与溢出更多菜单部件（基于 @base-ui/react Menu）。
 */
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { cn } from "@matt-ui/utils";
import { ChevronDown, MoreHorizontal } from "lucide-react";
import type { ReactNode } from "react";
import type { SelectionActionOption, SelectionActionsSurface } from "./selection-actions.types.js";
import {
  SELECTION_ACTIONS_FOCUS_RING,
  selectionActionsButtonVariants,
  selectionActionsMenuItemVariants,
  selectionActionsMenuPopupVariants,
} from "./selection-actions.variants.js";

export interface SelectionDropdownProps {
  label: string;
  icon?: ReactNode;
  iconOnly?: boolean;
  options: SelectionActionOption[];
  disabled: boolean;
  selectedText: string;
  surface: SelectionActionsSurface;
  align?: "start" | "end";
  onSelect?: (actionId: string, selectedText: string) => void;
}

const DropdownMenuOptions = ({
  options,
  selectedText,
  surface,
  onSelect,
}: {
  options: SelectionActionOption[];
  selectedText: string;
  surface: SelectionActionsSurface;
  onSelect?: (actionId: string, selectedText: string) => void;
}) => {
  const mutedCls = surface === "obsidian" ? "text-zinc-400" : "text-muted-foreground";
  return (
    <>
      {options.map((opt) => (
        <BaseMenu.Item
          key={opt.id}
          disabled={opt.disabled}
          onClick={() => onSelect?.(opt.id, selectedText)}
          className={selectionActionsMenuItemVariants({ surface })}
        >
          <span className="flex min-w-0 items-center gap-2">
            {opt.icon && <span className="shrink-0 opacity-75">{opt.icon}</span>}
            <span className="flex min-w-0 flex-col">
              <span className="truncate font-medium">{opt.label}</span>
              {opt.description && (
                <span className={cn("truncate text-[11px]", mutedCls)}>{opt.description}</span>
              )}
            </span>
          </span>
          {opt.shortcut && (
            <kbd aria-hidden="true" className={cn("shrink-0 font-mono text-[10px]", mutedCls)}>
              {opt.shortcut}
            </kbd>
          )}
        </BaseMenu.Item>
      ))}
    </>
  );
};

export const SelectionDropdownButton = (p: SelectionDropdownProps) => (
  <BaseMenu.Root disabled={p.disabled}>
    <BaseMenu.Trigger
      render={
        <button
          type="button"
          disabled={p.disabled}
          aria-label={p.iconOnly ? p.label : undefined}
          title={p.iconOnly ? p.label : undefined}
          onMouseDown={(e) => e.preventDefault()}
          className={cn(
            selectionActionsButtonVariants({ surface: p.surface, iconOnly: Boolean(p.iconOnly) }),
            SELECTION_ACTIONS_FOCUS_RING,
          )}
        >
          {p.icon}
          {!p.iconOnly && (
            <>
              <span>{p.label}</span>
              <ChevronDown aria-hidden="true" className="size-3 opacity-60" />
            </>
          )}
        </button>
      }
    />
    <BaseMenu.Portal>
      <BaseMenu.Positioner
        side="bottom"
        align={p.align ?? "start"}
        sideOffset={8}
        collisionPadding={12}
        className="z-(--ui-z-popover)"
      >
        <BaseMenu.Popup
          data-slot="selection-actions-menu"
          className={selectionActionsMenuPopupVariants({ surface: p.surface })}
        >
          <DropdownMenuOptions
            options={p.options}
            selectedText={p.selectedText}
            surface={p.surface}
            onSelect={p.onSelect}
          />
        </BaseMenu.Popup>
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  </BaseMenu.Root>
);

export const SelectionOverflowMenu = ({
  label,
  options,
  loading,
  selectedText,
  surface,
  onAction,
}: {
  label: string;
  options: SelectionActionOption[];
  loading: boolean;
  selectedText: string;
  surface: SelectionActionsSurface;
  onAction?: (actionId: string, selectedText: string) => void;
}) => (
  <SelectionDropdownButton
    label={label}
    icon={<MoreHorizontal aria-hidden="true" className="size-3.5 opacity-75" />}
    iconOnly
    options={options}
    disabled={loading}
    selectedText={selectedText}
    surface={surface}
    align="end"
    onSelect={onAction}
  />
);
