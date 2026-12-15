// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { Repeat } from "lucide-react";
import { type ComponentProps, type ReactNode, useMemo, useState } from "react";

export const feedbackMemoryVariants =
  "@container/memory mx-auto box-border w-full max-w-[680px] min-w-0 rounded-xl bg-card font-sans text-[13px] leading-5 text-card-foreground shadow-sm ring-1 ring-border [&_*]:box-border";

export const memoryColors = [
  "text-window-system",
  "text-primary",
  "text-context-user",
  "text-context-tool",
  "text-conflict",
];
export const memoryBoard =
  "grid grid-cols-[minmax(0,1fr)] items-center gap-y-2.5 p-4 @min-[560px]/memory:grid-cols-[minmax(0,1fr)_92px_minmax(0,1fr)]";
export const memoryHeading =
  "flex h-[18px] min-w-0 items-center gap-1.5 text-xs leading-4 font-medium text-muted-foreground";
export const memoryList = "m-0 grid min-w-0 list-none gap-2 p-0";
export const memoryCard =
  "relative flex h-[60px] min-w-0 flex-col justify-center rounded-xl px-3 motion-safe:animate-[memory-card-in_var(--ui-duration-slow)_var(--ui-ease-out)]";
export const memoryPort =
  "absolute top-1/2 hidden size-1.5 -translate-y-1/2 rounded-full bg-current ring-2 ring-card @min-[560px]/memory:block";
export const memoryButton =
  "relative m-0 inline-flex h-[22px] shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-card px-2 font-sans text-xs leading-[22px] font-medium text-card-foreground shadow-xs ring-1 ring-border outline-none transition-colors duration-(--ui-duration-fast) before:absolute before:-inset-y-2.5 before:-inset-x-0.5 hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-accent";
export const memoryBadge =
  "inline-block max-w-full truncate rounded-sm px-1.5 text-[11.5px] leading-[18px] font-medium";
export const memoryMotion = `
@media (prefers-reduced-motion: no-preference) {
  @keyframes memory-card-in { from { opacity: 0; transform: translateY(4px) } }
  @keyframes memory-rule-in { from { background-color: color-mix(in srgb,currentColor 14%,transparent) } }
  @keyframes memory-draw { from { stroke-dashoffset: 1 } }
  @keyframes memory-scan { 0%,100% { opacity: .2 } 50% { opacity: 1 } }
  @keyframes memory-ping { from { transform: scale(1); opacity: .45 } to { transform: scale(3.6); opacity: 0 } }
}`;
export interface MemoryFeedback {
  id: string;
  text: string;
  author?: string;
  source?: { label: string; icon?: ReactNode };
  at?: string;
  rule?: string;
}

export interface MemoryRule {
  id: string;
  text: string;
  topic?: string;
  color?: string;
  used?: number;
  state?: "new" | "kept";
}

export interface FeedbackMemoryProps extends Omit<ComponentProps<"section">, "children"> {
  feedback: readonly MemoryFeedback[];
  rules: readonly MemoryRule[];
  agent?: { id: string; name: string; color?: string };
  onKeep?: (id: string) => void;
  onForget?: (id: string) => void;
  limit?: number;
}
function PixelMark({ seed, learning = false }: { seed: string; learning?: boolean }) {
  let hash = 7;
  for (let i = 0; i < seed.length; i++) hash = (Math.imul(hash, 31) + seed.charCodeAt(i)) | 0;
  hash ^= hash >>> 16;
  return (
    <span aria-hidden className="grid size-full grid-cols-3 grid-rows-3 gap-[12%]">
      {Array.from({ length: 9 }, (_, i) => {
        const on = i === 0 || i === 8 || (hash & (1 << i)) !== 0;
        return (
          <span
            key={i}
            className={cn(
              "bg-current",
              !on && "opacity-15",
              learning &&
                "motion-safe:animate-[memory-scan_calc(var(--ui-duration-slow)*3)_ease-in-out_infinite]",
            )}
            style={
              learning ? { animationDelay: `calc(var(--ui-duration-instant) * ${i})` } : undefined
            }
          />
        );
      })}
    </span>
  );
}

function MemoryLinks({ notes, rows }: Pick<MemoryModel, "notes" | "rows">) {
  if (!notes.length || !rows.length) return null;
  // 卡片高 60、间距 8。两列按各自总高度居中，起点取卡片中线。
  const count = Math.max(notes.length, rows.length);
  const center = (length: number, index: number) => (count - length) * 34 + 30 + index * 68;
  return (
    <svg
      aria-hidden
      data-slot="feedback-memory-links"
      className="pointer-events-none col-start-2 row-start-2 hidden h-full w-full overflow-visible @min-[560px]/memory:block"
      viewBox={`0 0 92 ${count * 68 - 8}`}
      preserveAspectRatio="none"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeOpacity={0.65}
    >
      {notes.map(({ item, row }, index) => {
        if (!row) return null;
        const y = center(notes.length, index),
          target = center(rows.length, row.index);
        return (
          <path
            key={`${item.id}:${row.rule.id}`}
            className={cn(
              row.tone,
              "motion-safe:animate-[memory-draw_var(--ui-duration-slow)_var(--ui-ease-standard)]",
            )}
            style={{ color: row.rule.color }}
            pathLength={1}
            strokeDasharray="1 1"
            d={`M0 ${y} C46 ${y} 46 ${target} 92 ${target}`}
          />
        );
      })}
    </svg>
  );
}
type MemoryChoice = "kept" | "forgotten";
interface RuleRow {
  rule: MemoryRule;
  index: number;
  tone: string;
  count: number;
  pending: boolean;
}

function memoryModel(
  feedback: readonly MemoryFeedback[],
  rules: readonly MemoryRule[],
  limit: number,
  choices: ReadonlyMap<string, MemoryChoice>,
) {
  const lookup = new Map<string, RuleRow>();
  let pending = 0;
  rules.forEach((rule, index) => {
    const choice = choices.get(rule.id);
    if (choice === "forgotten") return;
    const review = rule.state === "new" && choice !== "kept";
    if (review) pending++;
    lookup.set(rule.id, {
      rule,
      index: lookup.size,
      tone: memoryColors[index % memoryColors.length]!,
      count: 0,
      pending: review,
    });
  });
  let learning = 0;
  for (const item of feedback) {
    if (item.rule === undefined) {
      learning++;
      continue;
    }
    const row = lookup.get(item.rule);
    if (row) row.count++;
  }
  const earlier = Math.max(0, feedback.length - Math.max(0, Math.floor(limit)));
  const notes = feedback
    .slice(earlier)
    .map((item) => ({ item, row: item.rule === undefined ? undefined : lookup.get(item.rule) }));
  const kept = lookup.size - pending;
  const summary = [`${kept} ${kept === 1 ? "rule" : "rules"} kept`];
  if (learning)
    summary.unshift(`Learning from ${learning} ${learning === 1 ? "correction" : "corrections"}`);
  if (pending) summary.push(`${pending} new to review`);
  return {
    notes,
    rows: Array.from(lookup.values()),
    earlier,
    learning,
    pending,
    summary: summary.join(", "),
  };
}
type MemoryModel = ReturnType<typeof memoryModel>;
function NoteByline({ author, source, at }: MemoryFeedback) {
  if (!author && !source && !at) return null;
  return (
    <div className="flex h-4 items-center gap-1.5 text-xs leading-4 text-muted-foreground">
      {author && (
        <>
          <span className="size-3 shrink-0 text-card-foreground">
            <PixelMark seed={author} />
          </span>
          <span title={author} className="min-w-0 truncate font-medium text-card-foreground">
            {author}
          </span>
        </>
      )}
      {source && (
        <span title={source.label} className="flex min-w-0 items-center gap-1">
          {source.icon && (
            <span
              aria-hidden
              className="grid size-3 shrink-0 place-items-center text-card-foreground [&_svg]:size-3"
            >
              {source.icon}
            </span>
          )}
          <span className="truncate">{source.label}</span>
        </span>
      )}
      {at && (
        <span title={at} className="ml-auto max-w-1/4 truncate text-right tabular-nums">
          {at}
        </span>
      )}
    </div>
  );
}

function FeedbackNote({ item, row }: MemoryModel["notes"][number]) {
  const learning = item.rule === undefined;
  const forgotten = !row && !learning;
  const relation = row
    ? `became the rule: ${row.rule.text}`
    : learning
      ? "still learning from it"
      : "not kept";
  return (
    <li className={cn(memoryCard, "gap-0.5 bg-foreground/[0.035]")}>
      <NoteByline {...item} />
      <span
        className={cn("truncate", forgotten && "text-muted-foreground line-through")}
        title={item.text}
      >
        “{item.text}”
      </span>
      <span className="sr-only">, {relation}</span>
      <span
        aria-hidden
        style={{ color: row?.rule.color }}
        className={cn(
          memoryPort,
          "-right-[3px]",
          row?.tone,
          learning && "text-trail",
          forgotten && "border border-solid border-input bg-card",
        )}
      >
        {learning && (
          <span className="absolute inset-0 rounded-full bg-current motion-safe:animate-[memory-ping_calc(var(--ui-duration-slow)*3)_ease-out_infinite]" />
        )}
      </span>
    </li>
  );
}

function FeedbackNotes({ notes, earlier }: Pick<MemoryModel, "notes" | "earlier">) {
  return (
    <>
      <div
        className={cn(
          memoryHeading,
          "row-start-3 mt-2.5 @min-[560px]/memory:col-start-1 @min-[560px]/memory:row-start-1 @min-[560px]/memory:mt-0",
        )}
      >
        Your feedback
        {earlier > 0 && <span className="ml-auto font-normal">+{earlier} earlier</span>}
      </div>
      <ul
        aria-label="Your feedback"
        className={cn(
          memoryList,
          "row-start-4 @min-[560px]/memory:col-start-1 @min-[560px]/memory:row-start-2",
        )}
      >
        {notes.map((note) => (
          <FeedbackNote key={note.item.id} {...note} />
        ))}
        {!notes.length && !earlier && (
          <li className={cn(memoryCard, "bg-foreground/[0.035] text-muted-foreground")}>
            No feedback yet
          </li>
        )}
      </ul>
    </>
  );
}
function Strength({ count }: { count: number }) {
  return (
    <span aria-hidden className="flex h-3.5 shrink-0 gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className={cn(
            "w-[3px] rounded-full bg-current transition-colors duration-(--ui-duration-normal)",
            n > count && "bg-foreground/10",
          )}
        />
      ))}
    </span>
  );
}
function Topic({ label }: { label: string }) {
  return (
    <span title={label} className={cn(memoryBadge, "min-w-0 bg-current/15")}>
      <span className="text-[color-mix(in_srgb,currentColor_52%,var(--color-card-foreground))]">
        {label}
      </span>
    </span>
  );
}

interface RuleCardProps {
  row: RuleRow;
  review: (id: string, choice: MemoryChoice) => void;
}
function RuleUsage({ used }: { used?: number }) {
  const usage = used ? `Used ${used}×` : "Not used yet";
  return (
    <span className="ml-auto flex min-w-0 items-center gap-1 text-muted-foreground" title={usage}>
      {!!used && (
        <Repeat
          aria-hidden
          size={14}
          strokeWidth={1.5}
          className="shrink-0 @max-[280px]/memory:hidden @min-[560px]/memory:@max-[600px]/memory:hidden"
        />
      )}
      <span className="truncate">{usage}</span>
    </span>
  );
}

function RuleDetails({ row, review }: RuleCardProps) {
  const { rule, count, pending } = row;
  const corrections = `${count} ${count === 1 ? "correction" : "corrections"}`;
  return (
    <div className="flex min-w-0 items-center gap-1.5 text-xs leading-[18px]">
      {rule.topic && <Topic label={rule.topic} />}
      {pending ? (
        <>
          <span className="sr-only">{corrections}</span>
          <span className="truncate text-muted-foreground">New</span>
          <button
            type="button"
            className={cn(
              memoryButton,
              "ml-auto bg-foreground text-background hover:bg-foreground/85 active:bg-foreground/80",
            )}
            onClick={() => review(rule.id, "kept")}
          >
            Keep
          </button>
          <button
            type="button"
            className={memoryButton}
            onClick={() => review(rule.id, "forgotten")}
          >
            Forget
          </button>
        </>
      ) : (
        <>
          <span className="min-w-0 truncate text-muted-foreground" title={corrections}>
            {corrections}
          </span>
          <RuleUsage used={rule.used} />
        </>
      )}
    </div>
  );
}
function RuleCard({ row, review }: RuleCardProps) {
  const { rule, tone, count, pending } = row;
  return (
    <li
      style={{ color: rule.color }}
      className={cn(
        memoryCard,
        tone,
        "gap-1 bg-card pl-3.5 shadow-xs ring-1 ring-border dark:bg-foreground/5",
        pending &&
          "gap-0.5 motion-safe:animate-[memory-rule-in_calc(var(--ui-duration-slow)*3)_ease-out]",
      )}
    >
      {count > 0 && <span aria-hidden className={cn(memoryPort, "-left-[3px]")} />}
      <div className="flex min-w-0 items-center justify-between gap-2.5">
        <span className="truncate font-medium text-card-foreground" title={rule.text}>
          {rule.text}
        </span>
        <Strength count={count} />
      </div>
      <RuleDetails row={row} review={review} />
    </li>
  );
}
const writer = { id: "writer", name: "Writer" };
interface LearnedProps {
  agent: NonNullable<FeedbackMemoryProps["agent"]>;
  model: MemoryModel;
  review: (rule: string, choice: MemoryChoice) => void;
}
function LearnedRules({ agent, model, review }: LearnedProps) {
  const { learning, pending, rows } = model;
  const heading = `What ${agent.name} learned`;
  return (
    <>
      <div className={cn(memoryHeading, "row-start-1 @min-[560px]/memory:col-start-3")}>
        <span className="size-4 shrink-0 p-0.5 text-window-system" style={{ color: agent.color }}>
          <PixelMark seed={agent.id} learning={learning > 0} />
        </span>
        <span className="truncate">{learning ? `${agent.name} is learning` : heading}</span>
        {pending > 0 && (
          <span className={cn(memoryBadge, "ml-auto shrink-0 bg-trail/10 text-trail-strong")}>
            {pending} new
          </span>
        )}
      </div>
      <ul
        aria-label={heading}
        className={cn(memoryList, "row-start-2 @min-[560px]/memory:col-start-3")}
      >
        {rows.map((row) => (
          <RuleCard key={row.rule.id} row={row} review={review} />
        ))}
        {!rows.length && (
          <li className="px-3 py-5 text-muted-foreground">
            {learning ? "Learning from your feedback…" : "No rules kept yet"}
          </li>
        )}
      </ul>
    </>
  );
}

export function FeedbackMemory({
  feedback,
  rules,
  agent = writer,
  limit = 8,
  onKeep,
  onForget,
  title = "Feedback memory",
  className,
  ...props
}: FeedbackMemoryProps) {
  const [choices, setChoices] = useState(() => new Map<string, MemoryChoice>());
  const model = useMemo(
    () => memoryModel(feedback, rules, limit, choices),
    [feedback, rules, limit, choices],
  );
  function review(id: string, choice: MemoryChoice) {
    const handle = choice === "kept" ? onKeep : onForget;
    if (handle) handle(id);
    else setChoices((previous) => new Map(previous).set(id, choice));
  }
  return (
    <section
      aria-label={title}
      data-slot="feedback-memory"
      className={cn(feedbackMemoryVariants, className)}
      {...props}
    >
      <style>{memoryMotion}</style>
      <output className="sr-only">{model.summary}</output>
      <div className={memoryBoard}>
        <FeedbackNotes notes={model.notes} earlier={model.earlier} />
        <MemoryLinks notes={model.notes} rows={model.rows} />
        <LearnedRules agent={agent} model={model} review={review} />
      </div>
    </section>
  );
}
