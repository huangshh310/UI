import { cn } from "@matt-ui/utils";
import { Check, ChevronDown, Pencil, Shield, Zap } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, type KeyboardEvent, type RefObject } from "react";
import type { RunControlsLabels, RunMode, RunPermission } from "./run-controls.types.js";
import { rcSegGroup, rcSegItem } from "./run-controls.variants.js";

interface PermissionOption {
  value: RunPermission;
  label: string;
  desc: string;
  danger?: boolean;
}

function buildPermissionOptions(labels: RunControlsLabels): readonly PermissionOption[] {
  return [
    { value: "ask", label: labels.permissionAsk, desc: labels.permissionAskDesc },
    { value: "edits", label: labels.permissionEdits, desc: labels.permissionEditsDesc },
    {
      value: "full",
      label: labels.permissionFull,
      desc: labels.permissionFullDesc,
      danger: true,
    },
  ];
}

function PermissionIcon({ value, size = 13 }: { value: RunPermission; size?: number }) {
  if (value === "edits") return <Pencil size={size} aria-hidden="true" className="shrink-0" />;
  if (value === "full") return <Zap size={size} aria-hidden="true" className="shrink-0" />;
  return <Shield size={size} aria-hidden="true" className="shrink-0" />;
}

export function ModeSwitch({
  mode,
  labels,
  onChange,
}: {
  mode: RunMode;
  labels: RunControlsLabels;
  onChange: (next: RunMode) => void;
}) {
  const groupName = useId();
  const options = [
    ["chat", labels.chat],
    ["act", labels.act],
  ] as const;
  return (
    <fieldset data-slot="run-controls-mode" className={cn("m-0 border-0 p-0", rcSegGroup)}>
      <legend className="sr-only">{labels.modeGroup}</legend>
      {options.map(([val, label]) => {
        const active = mode === val;
        return (
          <label
            key={val}
            className={cn(
              rcSegItem,
              "relative has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring",
              active && "bg-card text-card-foreground shadow-2xs ring-1 ring-border",
            )}
          >
            <input
              type="radio"
              name={groupName}
              value={val}
              checked={active}
              onChange={() => onChange(val)}
              className="absolute inset-0 m-0 cursor-pointer opacity-0"
            />
            <span>{label}</span>
          </label>
        );
      })}
    </fieldset>
  );
}

function nextMenuIndex(key: string, idx: number, count: number): number {
  if (key === "ArrowDown") return (idx + 1) % count;
  if (key === "ArrowUp") return (idx - 1 + count) % count;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  return -1;
}

function PermissionMenuItem({
  opt,
  checked,
  onPick,
  onKeyDown,
}: {
  opt: PermissionOption;
  checked: boolean;
  onPick: () => void;
  onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => void;
}) {
  return (
    <button
      type="button"
      role="menuitemradio"
      aria-checked={checked}
      onClick={onPick}
      onKeyDown={onKeyDown}
      className="m-0 flex w-full cursor-pointer appearance-none items-start gap-2.5 rounded-lg border-0 bg-transparent px-2.5 py-2 text-start font-sans transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
    >
      <span className={cn("mt-0.5", opt.danger ? "text-destructive" : "text-muted-foreground")}>
        <PermissionIcon value={opt.value} size={14} />
      </span>
      <span className="min-w-0 flex-1">
        <span
          className={cn(
            "block text-xs font-medium",
            opt.danger ? "text-destructive" : "text-popover-foreground",
          )}
        >
          {opt.label}
        </span>
        <span className="block text-[11px] leading-4 text-muted-foreground">{opt.desc}</span>
      </span>
      {checked && (
        <Check size={13} aria-hidden="true" className="mt-0.5 shrink-0 text-card-foreground" />
      )}
    </button>
  );
}

function useOutsideClose(
  ref: RefObject<HTMLDivElement | null>,
  open: boolean,
  onClose: () => void,
) {
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) onClose();
    };
    window.addEventListener("pointerdown", onPointer);
    return () => window.removeEventListener("pointerdown", onPointer);
  }, [ref, open, onClose]);
}

function PermissionMenuList({
  options,
  permission,
  groupLabel,
  reduced,
  onSelect,
  onClose,
}: {
  options: readonly PermissionOption[];
  permission: RunPermission;
  groupLabel: string;
  reduced: boolean;
  onSelect: (next: RunPermission) => void;
  onClose: () => void;
}) {
  const menuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    menuRef.current?.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus();
  }, []);

  const handleMenuKey = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (e.key === "Escape") return (e.preventDefault(), onClose());
    const nextIdx = nextMenuIndex(e.key, idx, options.length);
    if (nextIdx < 0) return;
    e.preventDefault();
    const items = menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]');
    items?.[nextIdx]?.focus();
  };

  return (
    <motion.div
      ref={menuRef}
      role="menu"
      aria-label={groupLabel}
      initial={reduced ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
      transition={reduced ? { duration: 0 } : { duration: 0.14 }}
      className="absolute bottom-full left-0 z-20 mb-2 w-60 rounded-xl bg-popover p-1.5 text-popover-foreground shadow-lg ring-1 ring-border"
    >
      {options.map((opt, idx) => (
        <PermissionMenuItem
          key={opt.value}
          opt={opt}
          checked={opt.value === permission}
          onPick={() => (onSelect(opt.value), onClose())}
          onKeyDown={(e) => handleMenuKey(e, idx)}
        />
      ))}
    </motion.div>
  );
}

interface PermissionMenuProps {
  permission: RunPermission;
  disabled: boolean;
  open: boolean;
  reduced: boolean;
  labels: RunControlsLabels;
  onOpenChange: (next: boolean) => void;
  onChange: (next: RunPermission) => void;
}

export function PermissionMenu(props: PermissionMenuProps) {
  const { permission, disabled, open, reduced, labels, onOpenChange, onChange } = props;
  const wrapRef = useRef<HTMLDivElement>(null);
  const options = buildPermissionOptions(labels);
  const current = options.find((o) => o.value === permission) ?? options[0]!;
  useOutsideClose(wrapRef, open, () => onOpenChange(false));
  const tone =
    current.danger && !disabled
      ? "text-destructive"
      : "text-muted-foreground hover:text-foreground";

  return (
    <div ref={wrapRef} data-slot="run-controls-permission" className="relative">
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => onOpenChange(!open)}
        className={cn(
          "m-0 inline-flex h-7 cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 bg-transparent px-2 font-sans text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-45",
          tone,
        )}
      >
        <PermissionIcon value={permission} />
        <span className="hidden @min-[26rem]/rc:inline">{current.label}</span>
        <span className="sr-only @min-[26rem]/rc:hidden">
          {labels.permissionCurrent(current.label)}
        </span>
        <ChevronDown size={11} aria-hidden="true" className="shrink-0 opacity-70" />
      </button>
      <AnimatePresence>
        {open && !disabled && (
          <PermissionMenuList
            options={options}
            permission={permission}
            groupLabel={labels.permissionGroup}
            reduced={reduced}
            onSelect={onChange}
            onClose={() => onOpenChange(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export function ContextRing({ value, labels }: { value?: number; labels: RunControlsLabels }) {
  if (value === undefined) return null;
  const clamped = Math.max(0, Math.min(1, value));
  const pct = Math.round(clamped * 100);
  const warn = clamped >= 0.8;
  const circ = 2 * Math.PI * 6;
  const usageText = labels.contextUsage(pct);
  return (
    <span
      data-slot="run-controls-context"
      title={usageText}
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 text-xs tabular-nums",
        warn ? "font-medium text-warning" : "text-muted-foreground",
      )}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="-rotate-90">
        <circle cx="8" cy="8" r="6" fill="none" stroke="var(--ui-border)" strokeWidth="2" />
        <circle
          cx="8"
          cy="8"
          r="6"
          fill="none"
          stroke={warn ? "var(--ui-conflict)" : "var(--ui-muted-foreground)"}
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - clamped)}
        />
      </svg>
      <span className="hidden @min-[26rem]/rc:inline">{pct}%</span>
      <span className="sr-only @min-[26rem]/rc:hidden">{usageText}</span>
    </span>
  );
}
