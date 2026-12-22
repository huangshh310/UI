import { ArrowUp, CornerDownRight, ListOrdered, Square, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { KeyboardEvent } from "react";
import { markSeed } from "./run-controls.helpers.js";
import { ContextRing, ModeSwitch, PermissionMenu } from "./run-controls.permissions.js";
import type {
  RunControlsLabels,
  RunMode,
  RunPermission,
  RunQueueItem,
  RunStatus,
} from "./run-controls.types.js";
import {
  rcCircleBtn,
  rcComposer,
  rcOutlineBtn,
  rcPrimaryBtn,
  rcQueueTray,
} from "./run-controls.variants.js";

export function AgentPixelMark({
  agentId,
  busy,
  size = 14,
  reduced,
}: {
  agentId: string;
  busy: boolean;
  size?: number;
  reduced: boolean;
}) {
  const seed = markSeed(agentId);
  const animate = busy && !reduced;
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, color: "var(--ui-trail)" }}
      className="inline-flex shrink-0 items-center justify-center"
    >
      <svg width={size} height={size} viewBox="0 0 12 12" fill="currentColor">
        {Array.from({ length: 9 }, (_, i) => {
          const on = ((seed >>> i) & 1) === 1 || i === 4;
          if (!on) return null;
          const r = Math.floor(i / 3);
          const c = i % 3;
          return (
            <motion.rect
              key={i}
              x={c * 4.5}
              y={r * 4.5}
              width="3"
              height="3"
              rx="0.6"
              initial={false}
              animate={animate ? { opacity: [0.35, 1, 0.35] } : { opacity: 1 }}
              transition={
                animate
                  ? { duration: 1.0, repeat: Infinity, delay: (r + c) * 0.12 }
                  : { duration: 0.15 }
              }
            />
          );
        })}
      </svg>
    </span>
  );
}

function QueueRow({
  item,
  isNext,
  reduced,
  labels,
  onUnqueue,
}: {
  item: RunQueueItem;
  isNext: boolean;
  reduced: boolean;
  labels: RunControlsLabels;
  onUnqueue?: (id: string) => void;
}) {
  return (
    <motion.li
      initial={reduced ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
      transition={reduced ? { duration: 0 } : { duration: 0.16 }}
      className="flex items-center gap-2 rounded-lg px-1 py-0.5 text-xs"
    >
      <ListOrdered size={13} aria-hidden="true" className="shrink-0 text-muted-foreground" />
      <span title={item.text} className="min-w-0 flex-1 truncate text-card-foreground">
        {item.text}
      </span>
      {isNext && (
        <span className="shrink-0 text-[11px] text-muted-foreground">{labels.queueNext}</span>
      )}
      {onUnqueue && (
        <button
          type="button"
          aria-label={labels.unqueue(item.text)}
          onClick={() => onUnqueue(item.id)}
          className="m-0 inline-flex size-5 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-sm border-0 bg-transparent p-0 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
        >
          <X size={12} aria-hidden="true" />
        </button>
      )}
    </motion.li>
  );
}

export function QueueTray({
  queue,
  reduced,
  labels,
  onUnqueue,
}: {
  queue?: readonly RunQueueItem[];
  reduced: boolean;
  labels: RunControlsLabels;
  onUnqueue?: (id: string) => void;
}) {
  if (!queue?.length) return null;
  return (
    <div data-slot="run-controls-queue" className={rcQueueTray}>
      <ul
        aria-label={labels.queueList}
        className="m-0 flex max-h-32 list-none flex-col gap-1 overflow-y-auto p-0"
      >
        <AnimatePresence initial={false}>
          {queue.map((item, idx) => (
            <QueueRow
              key={item.id}
              item={item}
              isNext={idx === 0}
              reduced={reduced}
              labels={labels}
              onUnqueue={onUnqueue}
            />
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}

interface ActionSlotProps {
  running: boolean;
  hasText: boolean;
  disabled: boolean;
  labels: RunControlsLabels;
  onSend?: () => void;
  onStop?: () => void;
  onSteer?: () => void;
  onQueue?: () => void;
}

function RunningTextActions({
  disabled,
  labels,
  onQueue,
  onSteer,
}: {
  disabled: boolean;
  labels: RunControlsLabels;
  onQueue?: () => void;
  onSteer?: () => void;
}) {
  return (
    <div className="inline-flex items-center gap-1.5">
      {onQueue && (
        <button type="button" disabled={disabled} onClick={onQueue} className={rcOutlineBtn}>
          <ListOrdered size={12} aria-hidden="true" />
          <span>{labels.queue}</span>
        </button>
      )}
      {onSteer && (
        <button type="button" disabled={disabled} onClick={onSteer} className={rcPrimaryBtn}>
          <CornerDownRight size={12} aria-hidden="true" />
          <span>{labels.steer}</span>
        </button>
      )}
    </div>
  );
}

function ActionSlot(props: ActionSlotProps) {
  const { running, hasText, disabled, labels, onSend, onStop, onSteer, onQueue } = props;
  if (running && hasText && (onQueue || onSteer)) {
    return (
      <RunningTextActions disabled={disabled} labels={labels} onQueue={onQueue} onSteer={onSteer} />
    );
  }
  if (running) {
    return onStop ? (
      <button type="button" aria-label={labels.stop} onClick={onStop} className={rcCircleBtn}>
        <Square size={10} fill="currentColor" aria-hidden="true" />
      </button>
    ) : null;
  }
  return onSend ? (
    <button
      type="button"
      aria-label={labels.send}
      disabled={disabled || !hasText}
      onClick={onSend}
      className={rcCircleBtn}
    >
      <ArrowUp size={14} aria-hidden="true" />
    </button>
  ) : null;
}

export interface ComposerBoxProps {
  draft: string;
  hintId: string;
  status: RunStatus;
  placeholder?: string;
  disabled: boolean;
  mode: RunMode;
  permission: RunPermission;
  menuOpen: boolean;
  context?: number;
  reduced: boolean;
  labels: RunControlsLabels;
  onDraftChange: (next: string) => void;
  onKeyDown: (e: KeyboardEvent<HTMLTextAreaElement>) => void;
  onModeChange: (next: RunMode) => void;
  onPermissionChange: (next: RunPermission) => void;
  onMenuOpenChange: (next: boolean) => void;
  onSend?: () => void;
  onStop?: () => void;
  onSteer?: () => void;
  onQueue?: () => void;
}

function ComposerToolbar({ props, running }: { props: ComposerBoxProps; running: boolean }) {
  const { labels } = props;
  return (
    <div className="flex items-center justify-between gap-2 pt-0.5">
      <div className="flex min-w-0 items-center gap-1.5">
        <ModeSwitch mode={props.mode} labels={labels} onChange={props.onModeChange} />
        <PermissionMenu
          permission={props.permission}
          disabled={props.disabled || props.mode === "chat"}
          open={props.menuOpen}
          reduced={props.reduced}
          labels={labels}
          onOpenChange={props.onMenuOpenChange}
          onChange={props.onPermissionChange}
        />
      </div>
      <div className="flex shrink-0 items-center gap-2.5">
        <ContextRing value={props.context} labels={labels} />
        <ActionSlot
          running={running}
          hasText={props.draft.trim().length > 0}
          disabled={props.disabled}
          labels={labels}
          onSend={props.onSend}
          onStop={props.onStop}
          onSteer={props.onSteer}
          onQueue={props.onQueue}
        />
      </div>
    </div>
  );
}

export function ComposerBox(props: ComposerBoxProps) {
  const { labels } = props;
  const running = props.status === "running";
  const placeholder =
    props.placeholder ?? (running ? labels.placeholderRunning : labels.placeholderIdle);
  return (
    <div data-slot="run-controls-composer" className={rcComposer}>
      <textarea
        rows={2}
        value={props.draft}
        disabled={props.disabled}
        aria-label={running ? labels.inputRunning : labels.inputIdle}
        aria-describedby={props.hintId}
        placeholder={placeholder}
        onChange={(e) => props.onDraftChange(e.currentTarget.value)}
        onKeyDown={props.onKeyDown}
        className="m-0 w-full resize-none border-0 bg-transparent p-0 font-sans text-[13.5px] leading-5 text-card-foreground placeholder:text-muted-foreground focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
      />
      <span id={props.hintId} className="sr-only">
        {running ? labels.hintRunning : labels.hintIdle}
      </span>
      <ComposerToolbar props={props} running={running} />
    </div>
  );
}
