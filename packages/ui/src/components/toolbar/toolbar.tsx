"use client";

/** Toolbar：把相关命令按钮组织为一个可键盘漫游的工具条。 */
import { Toolbar as BaseToolbar } from "@base-ui/react/toolbar";
import { cn } from "@matt-ui/utils";
import type { ToolbarProps } from "./toolbar.types.js";
import { toolbarButtonVariants, toolbarVariants } from "./toolbar.variants.js";

export const Toolbar = ({
  groups,
  orientation = "horizontal",
  disabled,
  loopFocus = true,
  className,
}: ToolbarProps) => (
  <BaseToolbar.Root
    orientation={orientation}
    disabled={disabled}
    loopFocus={loopFocus}
    data-slot="toolbar"
    className={cn(toolbarVariants({ orientation }), className)}
  >
    {groups.map((items, groupIndex) => (
      <div key={groupIndex} className="contents">
        {groupIndex > 0 && (
          <BaseToolbar.Separator className="bg-border data-[orientation=vertical]:mx-1 data-[orientation=vertical]:w-px data-[orientation=horizontal]:my-1 data-[orientation=horizontal]:h-px" />
        )}
        <BaseToolbar.Group
          className={cn("flex gap-1", orientation === "vertical" && "flex-col items-stretch")}
        >
          {items.map((item) => (
            <BaseToolbar.Button
              key={item.id}
              aria-label={item.ariaLabel}
              disabled={item.disabled}
              onClick={item.onClick}
              className={toolbarButtonVariants()}
            >
              {item.label}
            </BaseToolbar.Button>
          ))}
        </BaseToolbar.Group>
      </div>
    ))}
  </BaseToolbar.Root>
);
