"use client";

import { cn } from "@matt-ui/utils";
import { Check } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from "react";
import { bsMenuPanel } from "./billing-schedule.variants.js";

export function useDismissLayer(
  open: boolean,
  containerRef: RefObject<HTMLElement | null>,
  onClose: () => void,
) {
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) onClose();
    };
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, containerRef, onClose]);
}

export interface ListboxOption<T extends string> {
  value: T;
  label: string;
  sublabel?: string;
}

function handleMenuKey(
  e: KeyboardEvent<HTMLDivElement>,
  count: number,
  activeIdx: number,
  setActiveIdx: (next: number) => void,
  onPickIndex: (idx: number) => void,
) {
  const keyMap: Record<string, number> = {
    ArrowDown: (activeIdx + 1) % count,
    ArrowUp: (activeIdx - 1 + count) % count,
    Home: 0,
    End: count - 1,
  };
  if (Object.hasOwn(keyMap, e.key)) {
    e.preventDefault();
    setActiveIdx(keyMap[e.key]!);
    return;
  }
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    onPickIndex(activeIdx);
  }
}

function MenuOptionRow<T extends string>({
  opt,
  active,
  highlighted,
  onHover,
  onPick,
}: {
  opt: ListboxOption<T>;
  active: boolean;
  highlighted: boolean;
  onHover: () => void;
  onPick: () => void;
}) {
  return (
    <button
      aria-pressed={active}
      className={cn(
        "m-0 flex w-full cursor-pointer appearance-none items-center justify-between gap-3 rounded-lg border-0 px-2.5 py-1.5 text-left text-xs transition-colors focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
        highlighted ? "bg-muted text-foreground" : "bg-transparent text-popover-foreground",
      )}
      onClick={onPick}
      onMouseEnter={onHover}
      type="button"
    >
      <span className="flex min-w-0 flex-col">
        <span className="truncate font-medium">{opt.label}</span>
        {opt.sublabel ? (
          <span className="text-[11px] tabular-nums text-muted-foreground">{opt.sublabel}</span>
        ) : null}
      </span>
      {active ? <Check aria-hidden="true" className="size-3.5 shrink-0 text-trail-strong" /> : null}
    </button>
  );
}

function useMenuPanelFocus<T extends string>(
  options: readonly ListboxOption<T>[],
  selectedValue?: T,
) {
  const [focusIdx, setFocusIdx] = useState(() =>
    Math.max(
      0,
      options.findIndex((o) => o.value === selectedValue),
    ),
  );
  const panelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    panelRef.current?.focus();
  }, []);
  return { focusIdx, setFocusIdx, panelRef };
}

interface MenuListboxInnerProps<T extends string> {
  options: readonly ListboxOption<T>[];
  selectedValue?: T;
  align: "start" | "end";
  placement: "bottom" | "top";
  ariaLabel: string;
  onSelect: (val: T) => void;
  onClose: () => void;
}

function MenuListboxInner<T extends string>(p: MenuListboxInnerProps<T>) {
  const reduced = Boolean(useReducedMotion());
  const { focusIdx, setFocusIdx, panelRef } = useMenuPanelFocus(p.options, p.selectedValue);
  const pickAt = (idx: number) => {
    const target = p.options[idx];
    if (target) p.onSelect(target.value);
    p.onClose();
  };

  return (
    <motion.div
      ref={panelRef}
      aria-label={p.ariaLabel}
      tabIndex={-1}
      initial={reduced ? false : { opacity: 0, scale: 0.96, y: p.placement === "top" ? 4 : -4 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
      transition={reduced ? { duration: 0 } : { duration: 0.14, ease: "easeOut" }}
      onKeyDown={(e) => handleMenuKey(e, p.options.length, focusIdx, setFocusIdx, pickAt)}
      className={cn(
        bsMenuPanel,
        p.align === "end" ? "end-0" : "start-0",
        p.placement === "top" ? "bottom-full mb-1.5 mt-0" : "top-full",
        "focus:outline-none",
      )}
    >
      {p.options.map((opt, idx) => (
        <MenuOptionRow
          active={opt.value === p.selectedValue}
          highlighted={idx === focusIdx}
          key={opt.value}
          onHover={() => setFocusIdx(idx)}
          onPick={() => pickAt(idx)}
          opt={opt}
        />
      ))}
    </motion.div>
  );
}

export function MenuListbox<T extends string>({
  open,
  options,
  selectedValue,
  align = "start",
  placement = "bottom",
  ariaLabel,
  onSelect,
  onClose,
}: {
  open: boolean;
  options: readonly ListboxOption<T>[];
  selectedValue?: T;
  align?: "start" | "end";
  placement?: "bottom" | "top";
  ariaLabel: string;
  onSelect: (val: T) => void;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {open ? (
        <MenuListboxInner
          align={align}
          ariaLabel={ariaLabel}
          onClose={onClose}
          onSelect={onSelect}
          options={options}
          placement={placement}
          selectedValue={selectedValue}
        />
      ) : null}
    </AnimatePresence>
  );
}

export function DropdownTriggerSlot({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useDismissLayer(open, ref, onClose);
  return (
    <div ref={ref} className="relative">
      {children}
    </div>
  );
}
