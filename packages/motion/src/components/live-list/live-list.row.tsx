"use client";

import { cn } from "@matt-ui/utils";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { LiveAvatar } from "./live-list.header.js";
import {
  buildFreshFadeStyle,
  buildFreshTintStyle,
  buildGroupDotStyle,
  getFirstName,
} from "./live-list.model.js";
import { LiveRollingText } from "./live-list.rolling.js";
import type { LiveItem, LiveListLabels, LivePerson } from "./live-list.types.js";
import {
  LIVE_LIST_CHECK_TRANSITION,
  LIVE_LIST_DEFAULTS,
  LIVE_LIST_EASE,
  LIVE_LIST_GROUP_BTN_CLASS,
  LIVE_LIST_GROW_TRANSITION,
  LIVE_LIST_ROW_CLASS,
  LIVE_LIST_STRIKE_TRANSITION,
} from "./live-list.variants.js";

interface LiveGroupHeaderProps {
  groupId: string;
  label: string;
  hue?: number;
  count: number;
  open: boolean;
  quiet?: boolean;
  panelId: string;
  onToggle: () => void;
}

export const LiveGroupHeader = (p: LiveGroupHeaderProps) => {
  const reduced = Boolean(useReducedMotion());
  const chevronTransition = reduced ? { duration: 0 } : LIVE_LIST_GROW_TRANSITION;
  return (
    <button
      type="button"
      data-slot="live-list-group-toggle"
      data-group={p.groupId}
      aria-expanded={p.open}
      aria-controls={p.panelId}
      onClick={p.onToggle}
      className={LIVE_LIST_GROUP_BTN_CLASS}
    >
      {p.hue !== undefined && (
        <span
          aria-hidden="true"
          className="size-2 shrink-0 rounded-[2.5px]"
          style={buildGroupDotStyle(p.hue)}
        />
      )}
      <span
        className={cn(
          "truncate text-[12px] font-medium leading-none",
          p.quiet ? "text-muted-foreground" : "text-foreground/85",
        )}
      >
        {p.label}
      </span>
      <LiveRollingText value={p.count} className="text-[12px] leading-none text-muted-foreground" />
      <motion.span
        aria-hidden="true"
        animate={{ rotate: p.open ? 0 : -90 }}
        initial={false}
        transition={chevronTransition}
        className="ml-auto inline-flex items-center text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 [@media(hover:none)]:opacity-100"
      >
        <ChevronDown className="size-3" />
      </motion.span>
    </button>
  );
};

export const LiveGrowRow = ({ children }: { children: ReactNode }) => {
  const reduced = Boolean(useReducedMotion());
  const transition = reduced ? { duration: 0 } : LIVE_LIST_GROW_TRANSITION;
  return (
    <motion.div
      initial={reduced ? { opacity: 1 } : { height: 0, opacity: 0 }}
      animate={{ height: LIVE_LIST_DEFAULTS.rowHeight, opacity: 1 }}
      exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
      transition={transition}
      className="overflow-hidden"
    >
      {children}
    </motion.div>
  );
};

export const LiveFoldPanel = ({
  id,
  groupId,
  open,
  children,
}: {
  id: string;
  groupId: string;
  open: boolean;
  children: ReactNode;
}) => {
  const reduced = Boolean(useReducedMotion());
  return (
    <motion.div
      id={id}
      data-slot="live-list-group-panel"
      data-group={groupId}
      aria-hidden={!open}
      inert={!open || undefined}
      initial={false}
      animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
      transition={reduced ? { duration: 0 } : LIVE_LIST_GROW_TRANSITION}
      className="overflow-hidden"
    >
      {children}
    </motion.div>
  );
};

const LiveCheckbox = ({
  checked,
  disabled,
  ariaLabel,
  reduced,
  onToggle,
}: {
  checked: boolean;
  disabled: boolean;
  ariaLabel: string;
  reduced: boolean;
  onToggle: () => void;
}) => (
  <label className="relative z-[1] -m-1.5 inline-flex shrink-0 cursor-pointer items-center justify-center p-1.5 has-[:disabled]:cursor-default">
    <input
      type="checkbox"
      checked={checked}
      disabled={disabled}
      aria-label={ariaLabel}
      onChange={onToggle}
      className="peer absolute inset-0 m-0 size-full cursor-pointer opacity-0 disabled:cursor-default"
    />
    <span
      className={cn(
        "inline-flex size-[17px] items-center justify-center rounded-[5px] transition-colors duration-(--ui-duration-fast) peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-disabled:opacity-60",
        checked
          ? "bg-foreground text-card"
          : "border-[1.5px] border-solid border-border bg-card hover:border-foreground/55",
      )}
    >
      <svg width="11" height="11" viewBox="0 0 11 11" fill="none" aria-hidden="true">
        <motion.path
          d="M2.2 5.7L4.5 8L8.8 3.2"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={false}
          animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
          transition={reduced ? { duration: 0 } : LIVE_LIST_CHECK_TRANSITION}
        />
      </svg>
    </span>
  </label>
);

interface LiveFreshOverlayProps {
  fresh: boolean;
  hue: number;
  firstName: string;
  reduced: boolean;
  justNow: (name: string) => string;
}

const LiveFreshOverlay = ({ fresh, hue, firstName, reduced, justNow }: LiveFreshOverlayProps) => {
  const fade = reduced ? { duration: 0 } : { duration: 0.2, ease: LIVE_LIST_EASE };
  const tintExit = reduced ? { duration: 0 } : { duration: 0.6, ease: LIVE_LIST_EASE };
  return (
    <>
      <AnimatePresence>
        {fresh && (
          <motion.span
            key="fresh-tint"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: tintExit }}
            transition={fade}
            style={buildFreshTintStyle(hue)}
            className="pointer-events-none absolute inset-0 rounded-[9px]"
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {fresh && firstName && (
          <motion.span
            key="fresh-badge"
            data-slot="live-list-fresh-badge"
            initial={reduced ? { opacity: 1 } : { opacity: 0, x: 4 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, x: 4 }}
            transition={fade}
            style={buildFreshFadeStyle(hue)}
            className="pointer-events-none absolute right-[38px] top-1/2 z-[2] hidden -translate-y-1/2 pl-5 pr-1 text-[11.5px] leading-none text-muted-foreground min-[360px]:inline"
          >
            {justNow(firstName)}
          </motion.span>
        )}
      </AnimatePresence>
    </>
  );
};

const LiveRowTitle = ({
  title,
  checked,
  reduced,
}: {
  title: string;
  checked: boolean;
  reduced: boolean;
}) => (
  <span className="relative z-[1] min-w-0 flex-1 overflow-hidden">
    <span
      className={cn(
        "relative inline-block max-w-full truncate align-middle text-[13px] leading-snug transition-colors duration-(--ui-duration-normal)",
        checked ? "text-muted-foreground" : "text-foreground",
      )}
    >
      {title}
      <motion.span
        aria-hidden="true"
        initial={false}
        animate={{ scaleX: checked ? 1 : 0 }}
        transition={reduced ? { duration: 0 } : LIVE_LIST_STRIKE_TRANSITION}
        className="pointer-events-none absolute inset-x-0 top-1/2 h-px origin-left bg-muted-foreground"
      />
    </span>
  </span>
);

interface LiveRowProps {
  item: LiveItem;
  person: LivePerson | undefined;
  fresh: boolean;
  disabled: boolean;
  readOnly: boolean;
  labels: LiveListLabels;
  onToggle: () => void;
}

export const LiveRow = (p: LiveRowProps) => {
  const reduced = Boolean(useReducedMotion());
  const checked = Boolean(p.item.done);
  const hue = p.person?.hue ?? 240;
  const firstName = p.person ? getFirstName(p.person.name) : "";

  return (
    <div data-slot="live-list-row" data-item-id={p.item.id} className={LIVE_LIST_ROW_CLASS}>
      <LiveFreshOverlay
        fresh={p.fresh}
        hue={hue}
        firstName={firstName}
        reduced={reduced}
        justNow={p.labels.justNow}
      />
      <LiveCheckbox
        checked={checked}
        disabled={p.disabled || p.readOnly}
        ariaLabel={p.labels.toggleItemAria(p.item.title, checked)}
        reduced={reduced}
        onToggle={p.onToggle}
      />
      <LiveRowTitle title={p.item.title} checked={checked} reduced={reduced} />
      {p.person && (
        <span className="relative z-[1] shrink-0">
          <LiveAvatar person={p.person} size="sm" />
        </span>
      )}
    </div>
  );
};
