"use client";

import { cn } from "@matt-ui/utils";
import { Check } from "lucide-react";
import type { KeyboardEvent, RefObject } from "react";
import { RouterModelLogo } from "./model-router.flow.js";
import { formatTokenPrice, resolveModelColor } from "./model-router.logic.js";
import type { ModelRouterSurface, RouterModel } from "./model-router.types.js";
import { modelRouterSurfaceStyles } from "./model-router.variants.js";

interface FallbackMenuOptionProps {
  id: string;
  model: RouterModel;
  index: number;
  selected: boolean;
  active: boolean;
  surface: ModelRouterSurface;
  currencySymbol: string;
  onHover: () => void;
  onPick: () => void;
}

export interface FallbackMenuListProps {
  baseId: string;
  heading: string;
  value: string;
  activeIndex: number;
  models: readonly RouterModel[];
  surface: ModelRouterSurface;
  currencySymbol: string;
  alignRight?: boolean;
  listRef: RefObject<HTMLDivElement | null>;
  onHover: (index: number) => void;
  onPick: (id: string) => void;
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
}

function FallbackMenuOption(props: FallbackMenuOptionProps) {
  const { id, model, index, selected, active, surface, currencySymbol, onHover, onPick } = props;
  const styles = modelRouterSurfaceStyles[surface];
  const color = resolveModelColor(model, index);

  return (
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus -- 键盘由父级 listbox 与 aria-activedescendant 管理
    <div
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 富内容模型菜单选项
      role="option"
      id={id}
      aria-selected={selected}
      onPointerEnter={onHover}
      onClick={onPick}
      className={cn(
        "flex cursor-pointer items-center justify-between gap-2 px-2 py-1.5 text-[12px]",
        styles.menuItem,
        active && "bg-muted",
      )}
    >
      <span className="inline-flex min-w-0 items-center gap-2 truncate font-medium text-foreground">
        <RouterModelLogo model={model} color={color} />
        <span className="truncate">{model.name}</span>
      </span>
      <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] text-muted-foreground">
        <span>{formatTokenPrice(model.cost, currencySymbol)}</span>
        {selected && <Check aria-hidden="true" className="size-3.5 text-trail-strong" />}
      </span>
    </div>
  );
}

export function FallbackMenuList({
  baseId,
  heading,
  value,
  activeIndex,
  models,
  surface,
  currencySymbol,
  alignRight,
  listRef,
  onHover,
  onPick,
  onKeyDown,
}: FallbackMenuListProps) {
  const styles = modelRouterSurfaceStyles[surface];

  return (
    <div
      data-slot="model-router-menu"
      className={cn(styles.menu, alignRight ? "right-0" : "left-0")}
    >
      <div className="px-2 py-1 text-[11px] font-medium text-muted-foreground">{heading}</div>
      <div
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 菜单项包含图标、单价与对勾，原生 select 无法承载
        role="listbox"
        ref={listRef}
        tabIndex={0}
        aria-label={heading}
        aria-activedescendant={`${baseId}-opt-${activeIndex}`}
        onKeyDown={onKeyDown}
        className="flex flex-col gap-0.5 outline-none"
      >
        {models.map((model, index) => (
          <FallbackMenuOption
            key={model.id}
            id={`${baseId}-opt-${index}`}
            model={model}
            index={index}
            selected={model.id === value}
            active={index === activeIndex}
            surface={surface}
            currencySymbol={currencySymbol}
            onHover={() => onHover(index)}
            onPick={() => onPick(model.id)}
          />
        ))}
      </div>
    </div>
  );
}
