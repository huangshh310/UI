"use client";

/** Toolbar：把相关命令按钮组织为一个可键盘漫游的工具条。 */
import { Toolbar as BaseToolbar } from "@base-ui/react/toolbar";
import { cn } from "@matt-ui/utils";
import type { ToolbarButtonItem, ToolbarProps } from "./toolbar.types.js";
import { toolbarButtonVariants, toolbarVariants } from "./toolbar.variants.js";

const ToolbarGroup = ({
  items,
  vertical,
  onItemClick,
}: {
  items: ToolbarButtonItem[];
  vertical: boolean;
  onItemClick?: (item: ToolbarButtonItem) => void;
}) => (
  <BaseToolbar.Group
    data-slot="toolbar-group"
    className={cn("flex gap-1", vertical && "flex-col items-stretch")}
  >
    {items.map((item) => (
      <BaseToolbar.Button
        key={item.id}
        data-slot="toolbar-button"
        aria-label={item.ariaLabel}
        disabled={item.disabled}
        onClick={() => {
          item.onClick?.();
          onItemClick?.(item);
        }}
        className={toolbarButtonVariants()}
      >
        {item.label}
      </BaseToolbar.Button>
    ))}
  </BaseToolbar.Group>
);

export const Toolbar = ({
  groups,
  onItemClick,
  orientation = "horizontal",
  disabled,
  loopFocus = true,
  className,
  style,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
}: ToolbarProps) => (
  <BaseToolbar.Root
    orientation={orientation}
    disabled={disabled}
    loopFocus={loopFocus}
    aria-label={ariaLabel}
    aria-labelledby={ariaLabelledBy}
    data-slot="toolbar"
    className={cn(toolbarVariants({ orientation }), className)}
    style={style}
  >
    {groups.map((items, groupIndex) => (
      <div key={items[0]?.id ?? groupIndex} className="contents">
        {groupIndex > 0 && (
          <BaseToolbar.Separator
            data-slot="toolbar-separator"
            className="bg-border data-[orientation=vertical]:mx-1 data-[orientation=vertical]:w-px data-[orientation=horizontal]:my-1 data-[orientation=horizontal]:h-px"
          />
        )}
        <ToolbarGroup
          items={items}
          vertical={orientation === "vertical"}
          onItemClick={onItemClick}
        />
      </div>
    ))}
  </BaseToolbar.Root>
);
