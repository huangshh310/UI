"use client";

import { useMemo, useState } from "react";
import { cn } from "@matt-ui/utils";
import type { FeedbackMemoryProps } from "./feedback-memory.types.js";
import { memoryModel, type MemoryChoice, type MemoryModel } from "./feedback-memory.model.js";
import { MemoryLinks, PixelMark } from "./feedback-memory.marks.js";
import { FeedbackNotes } from "./feedback-memory.notes.js";
import { RuleCard } from "./feedback-memory.rules.js";
import {
  feedbackMemoryVariants,
  memoryBadge,
  memoryBoard,
  memoryHeading,
  memoryList,
  memoryMotion,
} from "./feedback-memory.variants.js";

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
