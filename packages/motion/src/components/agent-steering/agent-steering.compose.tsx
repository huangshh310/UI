import { cn } from "@matt-ui/utils";
import { ArrowUp, Command, CornerDownLeft, X, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import type { AgentSteeringProps } from "./agent-steering.types.js";
import { steerButton, steerKey, steerSpring } from "./agent-steering.variants.js";

type SteerComposeProps = Pick<
  AgentSteeringProps,
  "draft" | "onDraftChange" | "onInterrupt" | "onQueue" | "placeholder"
>;
function SteerHint({ id, queue, interrupt }: { id: string; queue: boolean; interrupt: boolean }) {
  return (
    <div
      id={id}
      className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs leading-4 text-muted-foreground"
    >
      {queue && (
        <span className="inline-flex items-center gap-1.5">
          <kbd className={steerKey}>
            <CornerDownLeft size={10} aria-hidden />
            <span className="sr-only">Enter</span>
          </kbd>
          下一步
        </span>
      )}
      {interrupt && (
        <span className="inline-flex items-center gap-1">
          <kbd className={steerKey}>
            <Command size={10} aria-hidden />
            <span className="sr-only">Command 或 Ctrl 加</span>
          </kbd>
          <kbd className={steerKey}>
            <CornerDownLeft size={10} aria-hidden />
            <span className="sr-only">Enter</span>
          </kbd>
          立即执行
        </span>
      )}
    </div>
  );
}
function useSteerDraft({ draft, onDraftChange, onQueue, onInterrupt }: SteerComposeProps) {
  const [local, setLocal] = useState("");
  const field = useRef<HTMLTextAreaElement>(null);
  const text = draft ?? local;
  function change(value: string) {
    if (draft === undefined) setLocal(value);
    onDraftChange?.(value);
  }
  function submit(interrupt: boolean) {
    const send = interrupt ? onInterrupt : onQueue;
    if (!send || !text.trim()) return;
    send(text.trim());
    change("");
    field.current?.focus({ preventScroll: true });
  }
  function keyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Escape" && text) {
      event.preventDefault();
      event.stopPropagation();
      change("");
      return;
    }
    if (event.key !== "Enter" || event.shiftKey) return;
    const immediate = event.metaKey || event.ctrlKey;
    if (immediate && !onInterrupt) return;
    event.preventDefault();
    submit(immediate || !onQueue);
  }
  return { text, field, change, keyDown, submit };
}
export function SteerCompose(props: SteerComposeProps) {
  const { text, field, change, keyDown, submit } = useSteerDraft(props);
  const hint = useId();
  const immediate = !props.onQueue;
  return (
    <div className="px-(--steer-pad) py-3">
      <div className="flex items-end gap-1 rounded-lg bg-foreground/[.035] p-1.5 pl-2.5 ring-1 ring-border/60 focus-within:ring-ring">
        <textarea
          ref={field}
          aria-label="引导智能体"
          aria-describedby={hint}
          rows={1}
          value={text}
          onChange={(e) => change(e.currentTarget.value)}
          onKeyDown={keyDown}
          placeholder={props.placeholder ?? "补充执行指令…"}
          className="my-1 max-h-28 min-h-5 min-w-0 flex-1 resize-none appearance-none border-0 bg-transparent p-0 font-sans text-[13px] leading-5 text-foreground outline-none placeholder:text-muted-foreground [field-sizing:content]"
        />
        <button
          type="button"
          disabled={!text.trim()}
          aria-label={immediate ? "立即执行" : "加入下一步"}
          onClick={() => submit(immediate)}
          className={cn(
            steerButton,
            "size-7 bg-foreground text-background hover:bg-foreground/85 hover:text-background disabled:opacity-20",
          )}
        >
          <ArrowUp size={15} strokeWidth={2.5} aria-hidden />
        </button>
      </div>
      <SteerHint id={hint} queue={!!props.onQueue} interrupt={!!props.onInterrupt} />
    </div>
  );
}
type SteerQueueProps = Pick<AgentSteeringProps, "queue" | "onInterrupt" | "onRemove" | "status">;
export function SteerQueue({ queue, ...actions }: SteerQueueProps) {
  if (!queue?.length) return null;
  const done = actions.status === "done";
  return (
    <div
      data-slot="steer-queue"
      className="grid grid-rows-[1fr] motion-safe:transition-[grid-template-rows] motion-safe:duration-(--ui-duration-normal) motion-safe:starting:grid-rows-[0fr]"
    >
      <div className="min-h-0 overflow-clip">
        <div
          className={cn(
            "border-0 border-t border-solid border-border px-(--steer-pad) pt-2.5",
            done ? "pb-3" : "pb-1",
          )}
        >
          <div className="mb-1.5 flex items-center gap-1.5 text-[11px] leading-4 font-medium text-muted-foreground">
            {done ? "未采纳的指令" : "下一步执行"}
            <span className="rounded-sm bg-muted px-1 tabular-nums">{queue.length}</span>
          </div>
          <SteerNotes queue={queue} {...actions} />
        </div>
      </div>
    </div>
  );
}
function SteerNotes({
  queue,
  onInterrupt,
  onRemove,
  status,
}: SteerQueueProps & { queue: NonNullable<SteerQueueProps["queue"]> }) {
  const done = status === "done";
  return (
    <div className="grid gap-1.5">
      {queue.map((note) => (
        <motion.div
          key={note.id}
          layoutId={note.id}
          transition={steerSpring}
          className="relative flex min-w-0 items-center gap-1 rounded-lg bg-card py-1 pr-1 pl-2.5 shadow-xs ring-1 ring-border before:absolute before:top-2 before:left-0 before:h-4 before:w-0.5 before:rounded-full before:bg-(--steer-blue)"
        >
          <span className="min-w-0 flex-1 whitespace-pre-wrap wrap-anywhere">{note.text}</span>
          {!done && onInterrupt && (
            <button
              aria-label={`立即执行“${note.text}”`}
              type="button"
              onClick={() => onInterrupt(note.text, note.id)}
              className={cn(steerButton, "h-6 px-1.5")}
            >
              <Zap size={11} aria-hidden fill="currentColor" />
              立即执行
            </button>
          )}
          {!done && onRemove && (
            <button
              aria-label={`移除“${note.text}”`}
              type="button"
              onClick={() => onRemove(note.id)}
              className={cn(steerButton, "size-6")}
            >
              <X size={12} aria-hidden />
            </button>
          )}
        </motion.div>
      ))}
    </div>
  );
}
