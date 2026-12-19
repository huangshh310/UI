import { ArrowUp, CornerDownRight, ListOrdered, Square, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { KeyboardEvent } from "react";
import { markSeed } from "./run-controls.helpers.js";
import { ContextRing, ModeSwitch, PermissionMenu } from "./run-controls.permissions.js";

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
import type { RunMode, RunPermission, RunQueueItem, RunStatus } from "./run-controls.types.js";
import {
  rcCircleBtn,
  rcComposer,
  rcOutlineBtn,
  rcPrimaryBtn,
  rcQueueTray,
} from "./run-controls.variants.js";

function QueueRow({
  item,
  isNext,
  reduced,
  onUnqueue,
}: {
  item: RunQueueItem;
  isNext: boolean;
  reduced: boolean;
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
      {isNext && <span className="shrink-0 text-[11px] text-muted-foreground">下一条</span>}
      {onUnqueue && (
        <button
          type="button"
          aria-label={`从队列移除「${item.text}」`}
          onClick={() => onUnqueue(item.id)}
          className="m-0 inline-flex size-5 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-sm border-0 bg-transparent p-0 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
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
  onUnqueue,
}: {
  queue?: readonly RunQueueItem[];
  reduced: boolean;
  onUnqueue?: (id: string) => void;
}) {
  if (!queue?.length) return null;
  return (
    <div className={rcQueueTray}>
      <ul
        aria-label="待发队列"
        className="m-0 flex max-h-32 list-none flex-col gap-1 overflow-y-auto p-0"
      >
        <AnimatePresence initial={false}>
          {queue.map((item, idx) => (
            <QueueRow
              key={item.id}
              item={item}
              isNext={idx === 0}
              reduced={reduced}
              onUnqueue={onUnqueue}
            />
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}

function ActionSlot({
  running,
  hasText,
  onSend,
  onStop,
  onSteer,
  onQueue,
}: {
  running: boolean;
  hasText: boolean;
  onSend: () => void;
  onStop?: () => void;
  onSteer: () => void;
  onQueue: () => void;
}) {
  if (running && hasText) {
    return (
      <div className="inline-flex items-center gap-1.5">
        <button type="button" onClick={onQueue} className={rcOutlineBtn}>
          <ListOrdered size={12} aria-hidden="true" />
          <span>排队</span>
        </button>
        <button type="button" onClick={onSteer} className={rcPrimaryBtn}>
          <CornerDownRight size={12} aria-hidden="true" />
          <span>纠偏</span>
        </button>
      </div>
    );
  }
  if (running) {
    return (
      <button type="button" aria-label="停止运行 (Esc)" onClick={onStop} className={rcCircleBtn}>
        <Square size={10} fill="currentColor" aria-hidden="true" />
      </button>
    );
  }
  return (
    <button
      type="button"
      aria-label="发送消息 (Enter)"
      disabled={!hasText}
      onClick={onSend}
      className={rcCircleBtn}
    >
      <ArrowUp size={14} aria-hidden="true" />
    </button>
  );
}

export interface ComposerBoxProps {
  draft: string;
  hintId: string;
  status: RunStatus;
  placeholder?: string;
  mode: RunMode;
  permission: RunPermission;
  menuOpen: boolean;
  context?: number;
  reduced: boolean;
  onDraftChange: (next: string) => void;
  onKeyDown: (e: KeyboardEvent<HTMLTextAreaElement>) => void;
  onModeChange: (next: RunMode) => void;
  onPermissionChange: (next: RunPermission) => void;
  onMenuOpenChange: (next: boolean) => void;
  onSend: () => void;
  onStop?: () => void;
  onSteer: () => void;
  onQueue: () => void;
}

export function ComposerBox(props: ComposerBoxProps) {
  const running = props.status === "running";
  const placeholder =
    props.placeholder ?? (running ? "立即纠偏，或按 Alt+Enter 加入排队…" : "输入指令交给代理执行…");
  return (
    <div className={rcComposer}>
      <textarea
        rows={2}
        value={props.draft}
        aria-label={running ? "纠偏或排队消息" : "发送消息"}
        aria-describedby={props.hintId}
        placeholder={placeholder}
        onChange={(e) => props.onDraftChange(e.currentTarget.value)}
        onKeyDown={props.onKeyDown}
        className="m-0 w-full resize-none border-0 bg-transparent p-0 font-sans text-[13.5px] leading-5 text-card-foreground placeholder:text-muted-foreground focus:outline-none"
      />
      <span id={props.hintId} className="sr-only">
        {running
          ? "按 Enter 立即纠偏，按 Alt+Enter 加入待发队列，按 Shift+Enter 换行，按 Esc 停止运行。"
          : "按 Enter 发送消息，按 Shift+Enter 换行。"}
      </span>
      <div className="flex items-center justify-between gap-2 pt-0.5">
        <div className="flex min-w-0 items-center gap-1.5">
          <ModeSwitch mode={props.mode} onChange={props.onModeChange} />
          <PermissionMenu
            permission={props.permission}
            disabled={props.mode === "chat"}
            open={props.menuOpen}
            reduced={props.reduced}
            onOpenChange={props.onMenuOpenChange}
            onChange={props.onPermissionChange}
          />
        </div>
        <div className="flex shrink-0 items-center gap-2.5">
          <ContextRing value={props.context} />
          <ActionSlot
            running={running}
            hasText={props.draft.trim().length > 0}
            onSend={props.onSend}
            onStop={props.onStop}
            onSteer={props.onSteer}
            onQueue={props.onQueue}
          />
        </div>
      </div>
    </div>
  );
}
