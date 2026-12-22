"use client";

import { cn } from "@matt-ui/utils";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Plus } from "lucide-react";
import { useRef, type FormEvent, type KeyboardEvent, type RefObject } from "react";
import { buildGroupDotStyle } from "./live-list.model.js";
import type { DraftGroupQuery, LiveGroup, LiveListLabels } from "./live-list.types.js";
import {
  LIVE_LIST_ADD_BTN_CLASS,
  LIVE_LIST_EASE,
  LIVE_LIST_POPOVER_CLASS,
} from "./live-list.variants.js";

export interface LiveComposerProps {
  draft: string;
  groupQuery: DraftGroupQuery | null;
  activeMatchIndex: number;
  disabled: boolean;
  labels: LiveListLabels;
  onDraftChange: (next: string) => void;
  onActiveMatchChange: (index: number) => void;
  onSelectGroup: (groupId: string) => void;
  onDismissPopover: () => void;
  onSubmit: () => void;
}

const getSafeIndex = (index: number, count: number): number =>
  count === 0 ? 0 : ((index % count) + count) % count;

const KEY_STEP: Record<string, number> = {
  ArrowDown: 1,
  ArrowRight: 1,
  ArrowUp: -1,
  ArrowLeft: -1,
};

const applyComposerKey = (
  event: KeyboardEvent<HTMLInputElement>,
  groupQuery: DraftGroupQuery,
  safeIndex: number,
  actions: Pick<LiveComposerProps, "onActiveMatchChange" | "onDismissPopover" | "onSelectGroup">,
) => {
  const { matches, query } = groupQuery;
  const step = KEY_STEP[event.key];
  if (step !== undefined) {
    event.preventDefault();
    actions.onActiveMatchChange((safeIndex + step + matches.length) % matches.length);
    return;
  }
  if (event.key === "Escape") {
    event.preventDefault();
    actions.onDismissPopover();
    return;
  }
  const chosen = matches[safeIndex];
  const isComplete = event.key === "Tab" || (event.key === "Enter" && query !== chosen?.id);
  if (chosen && isComplete) {
    event.preventDefault();
    actions.onSelectGroup(chosen.id);
  }
};

const GroupMatchOption = ({
  group,
  selected,
  tabHint,
  onPick,
}: {
  group: LiveGroup;
  selected: boolean;
  tabHint: string;
  onPick: (groupId: string) => void;
}) => (
  <button
    type="button"
    role="menuitemradio"
    aria-checked={selected}
    onMouseDown={(event) => event.preventDefault()}
    onClick={() => onPick(group.id)}
    className={cn(
      "inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] border-0 bg-transparent px-2 py-1 font-sans text-[12px] font-medium text-foreground transition-colors outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
      selected ? "bg-muted" : "hover:bg-muted/60",
    )}
  >
    <span
      aria-hidden="true"
      className="size-2 shrink-0 rounded-[2.5px]"
      style={buildGroupDotStyle(group.hue)}
    />
    <span>{group.label}</span>
    {selected && (
      <kbd className="ml-0.5 hidden font-mono text-[10.5px] font-normal text-muted-foreground sm:inline">
        {tabHint}
      </kbd>
    )}
  </button>
);

const GroupMatchPopover = ({
  groupQuery,
  safeIndex,
  reduced,
  labels,
  onPick,
}: {
  groupQuery: DraftGroupQuery;
  safeIndex: number;
  reduced: boolean;
  labels: LiveListLabels;
  onPick: (groupId: string) => void;
}) => (
  <motion.div
    key="group-popover"
    role="menu"
    aria-label={labels.groupsPopoverAria}
    data-slot="live-list-group-popover"
    initial={reduced ? { opacity: 1 } : { opacity: 0, y: 4, scale: 0.98 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    exit={reduced ? { opacity: 0 } : { opacity: 0, y: 3, scale: 0.98 }}
    transition={reduced ? { duration: 0 } : { duration: 0.16, ease: LIVE_LIST_EASE }}
    className={LIVE_LIST_POPOVER_CLASS}
  >
    {groupQuery.matches.map((group, idx) => (
      <GroupMatchOption
        key={group.id}
        group={group}
        selected={idx === safeIndex}
        tabHint={labels.tabHint}
        onPick={onPick}
      />
    ))}
  </motion.div>
);

const LiveAddSubmitButton = ({
  visible,
  disabled,
  reduced,
  label,
}: {
  visible: boolean;
  disabled: boolean;
  reduced: boolean;
  label: string;
}) => (
  <AnimatePresence>
    {visible && (
      <motion.button
        key="add-btn"
        type="submit"
        disabled={disabled}
        data-slot="live-list-add-button"
        initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
        transition={reduced ? { duration: 0 } : { duration: 0.14, ease: LIVE_LIST_EASE }}
        className={LIVE_LIST_ADD_BTN_CLASS}
      >
        {label}
      </motion.button>
    )}
  </AnimatePresence>
);

const LiveComposerInput = ({
  inputRef,
  props,
  safeIndex,
  hasPopover,
}: {
  inputRef: RefObject<HTMLInputElement | null>;
  props: LiveComposerProps;
  safeIndex: number;
  hasPopover: boolean;
}) => (
  <input
    ref={inputRef}
    type="text"
    value={props.draft}
    disabled={props.disabled}
    data-slot="live-list-input"
    aria-label={props.labels.inputAria}
    placeholder={props.labels.inputPlaceholder}
    onChange={(e) => props.onDraftChange(e.target.value)}
    onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
      if (hasPopover && props.groupQuery) applyComposerKey(e, props.groupQuery, safeIndex, props);
    }}
    className="min-w-0 flex-1 border-0 bg-transparent font-sans text-[13px] text-foreground placeholder:text-muted-foreground outline-none max-sm:text-[16px] disabled:cursor-not-allowed disabled:opacity-50"
  />
);

export const LiveComposer = (props: LiveComposerProps) => {
  const { draft, groupQuery, activeMatchIndex, disabled, labels } = props;
  const reduced = Boolean(useReducedMotion());
  const inputRef = useRef<HTMLInputElement>(null);
  const safeIndex = getSafeIndex(activeMatchIndex, groupQuery?.matches.length ?? 0);
  const hasPopover = Boolean(groupQuery && groupQuery.matches.length > 0);

  return (
    <form
      data-slot="live-list-composer"
      onSubmit={(e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        props.onSubmit();
      }}
      className="relative flex h-[46px] items-center gap-2.5 border-0 border-t border-solid border-border px-4"
    >
      <AnimatePresence>
        {hasPopover && groupQuery && (
          <GroupMatchPopover
            groupQuery={groupQuery}
            safeIndex={safeIndex}
            reduced={reduced}
            labels={labels}
            onPick={(id) => {
              props.onSelectGroup(id);
              inputRef.current?.focus();
            }}
          />
        )}
      </AnimatePresence>
      <Plus aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
      <LiveComposerInput
        inputRef={inputRef}
        props={props}
        safeIndex={safeIndex}
        hasPopover={hasPopover}
      />
      <LiveAddSubmitButton
        visible={draft.trim().length > 0}
        disabled={disabled}
        reduced={reduced}
        label={labels.addButton}
      />
    </form>
  );
};
