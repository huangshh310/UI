import { Check, ChevronDown } from "lucide-react";
import { animate, useReducedMotion } from "motion/react";
import {
  type KeyboardEvent as ReactKeyboardEvent,
  type MutableRefObject,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { type KpiDeltaSummary, nextKpiMenuIndex } from "./kpi-board.a-model.js";
import type { KpiBoardLabels, KpiBoardOption, KpiBoardSurface } from "./kpi-board.types.js";
import { kpiBoardDeltaClass, kpiBoardPickerBtnClass } from "./kpi-board.variants.js";

/** 直接写入文本节点避免数字滚动动画逐帧触发 React 重渲染 */
export function KpiRollingValue({
  value,
  format,
  className,
  staticText,
}: {
  value: number;
  format: (v: number) => string;
  className?: string;
  staticText?: string;
}) {
  const nodeRef = useRef<HTMLParagraphElement | null>(null);
  const prevRef = useRef<number>(value);
  const reducedMotion = Boolean(useReducedMotion());
  const display = staticText ?? format(value);

  useEffect(() => {
    const node = nodeRef.current;
    if (!node || staticText !== undefined) return;
    const from = prevRef.current;
    prevRef.current = value;
    if (reducedMotion || Math.abs(from - value) < 1e-6) {
      node.textContent = format(value);
      return;
    }
    const ctrl = animate(from, value, {
      duration: 0.45,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        if (nodeRef.current) nodeRef.current.textContent = format(latest);
      },
    });
    return () => ctrl.stop();
  }, [value, format, reducedMotion, staticText]);

  return (
    <p ref={nodeRef} data-kpi-value="" className={className}>
      {display}
    </p>
  );
}

export function KpiDeltaRow({
  delta,
  compareLabel,
  surface,
  labels,
}: {
  delta: KpiDeltaSummary | null;
  compareLabel: string;
  surface: KpiBoardSurface;
  labels: KpiBoardLabels;
}) {
  if (!delta) return null;
  return (
    <div data-kpi-delta-row="" className="flex flex-wrap items-center gap-1.5">
      <span
        data-kpi-delta=""
        data-good={delta.good ? "true" : "false"}
        className={kpiBoardDeltaClass(surface, delta.good)}
      >
        <span aria-hidden="true" className="text-[9px] leading-none">
          {delta.direction === "up" ? "▲" : "▼"}
        </span>
        <span className="sr-only">
          {delta.direction === "up" ? labels.deltaUpSr : labels.deltaDownSr}
        </span>
        <span>{delta.formatted}</span>
      </span>
      <span className="text-xs leading-4 text-muted-foreground">{compareLabel}</span>
    </div>
  );
}

function useDismissPicker(
  open: boolean,
  wrapElRef: MutableRefObject<HTMLDivElement | null>,
  triggerElRef: MutableRefObject<HTMLButtonElement | null>,
  onClose: () => void,
) {
  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (wrapElRef.current && !wrapElRef.current.contains(event.target as Node)) onClose();
    };
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      onClose();
      triggerElRef.current?.focus();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose, open, triggerElRef, wrapElRef]);
}

function PickerMenuItem({
  option,
  checked,
  onMountEl,
  onPick,
  onKeyDown,
}: {
  option: KpiBoardOption;
  checked: boolean;
  onMountEl: (el: HTMLButtonElement | null) => void;
  onPick: () => void;
  onKeyDown: (event: ReactKeyboardEvent<HTMLButtonElement>) => void;
}) {
  return (
    <button
      ref={onMountEl}
      type="button"
      role="menuitemradio"
      aria-checked={checked}
      onClick={onPick}
      onKeyDown={onKeyDown}
      className="flex h-7 w-full cursor-pointer items-center justify-between gap-3 rounded-md border-0 bg-transparent px-2 text-left text-xs text-popover-foreground transition-colors hover:bg-accent focus-visible:bg-accent focus-visible:outline-none"
    >
      <span className={checked ? "font-medium" : "font-normal"}>{option.label}</span>
      <Check
        size={13}
        strokeWidth={2}
        aria-hidden="true"
        className={`shrink-0 text-signal ${checked ? "opacity-100" : "opacity-0"}`}
      />
    </button>
  );
}

function PickerMenuList({
  options,
  activeId,
  ariaLabel,
  onSelect,
}: {
  options: readonly KpiBoardOption[];
  activeId: string;
  ariaLabel: string;
  onSelect: (id: string) => void;
}) {
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const handleKey = (idx: number, event: ReactKeyboardEvent<HTMLButtonElement>) => {
    const next = nextKpiMenuIndex(event.key, idx, options.length);
    if (next === null) return;
    event.preventDefault();
    itemRefs.current[next]?.focus();
  };

  return (
    <div
      role="menu"
      aria-label={ariaLabel}
      className="absolute right-0 z-(--ui-z-dropdown) mt-1.5 flex min-w-[144px] flex-col gap-0.5 rounded-[10px] bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-border"
    >
      {options.map((opt, idx) => (
        <PickerMenuItem
          key={opt.id}
          option={opt}
          checked={opt.id === activeId}
          onMountEl={(el) => {
            itemRefs.current[idx] = el;
          }}
          onPick={() => onSelect(opt.id)}
          onKeyDown={(event) => handleKey(idx, event)}
        />
      ))}
    </div>
  );
}

export interface KpiDropdownPickerProps {
  options: readonly KpiBoardOption[];
  value: string;
  ariaLabel: string;
  icon: ReactNode;
  surface: KpiBoardSurface;
  onChange: (nextId: string) => void;
}

export function KpiDropdownPicker(p: KpiDropdownPickerProps) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  useDismissPicker(open, wrapRef, triggerRef, () => setOpen(false));
  const activeOption = p.options.find((opt) => opt.id === p.value) ?? p.options[0];
  if (!activeOption) return null;

  return (
    <div ref={wrapRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-label={p.ariaLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={kpiBoardPickerBtnClass(p.surface)}
      >
        <span className="inline-flex shrink-0 text-muted-foreground" aria-hidden="true">
          {p.icon}
        </span>
        <span>{activeOption.label}</span>
        <ChevronDown
          size={13}
          strokeWidth={1.7}
          aria-hidden="true"
          className="shrink-0 text-muted-foreground"
        />
      </button>
      {open ? (
        <PickerMenuList
          options={p.options}
          activeId={activeOption.id}
          ariaLabel={p.ariaLabel}
          onSelect={(nextId) => {
            p.onChange(nextId);
            setOpen(false);
          }}
        />
      ) : null}
    </div>
  );
}
