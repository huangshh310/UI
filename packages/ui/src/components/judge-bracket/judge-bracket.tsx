"use client";

import { cn } from "@matt-ui/utils";
import { GitMerge, LoaderCircle } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { BracketBoard } from "./judge-bracket.board.js";
import { BracketDetail } from "./judge-bracket.detail.js";
import { buildBracket, type BracketMatch, type BracketModel } from "./judge-bracket.model.js";
import type { JudgeBracketProps } from "./judge-bracket.types.js";
import { bracketShell, bracketStyles } from "./judge-bracket.variants.js";

interface HeaderProps extends Pick<JudgeBracketProps, "title" | "task"> {
  bracket: BracketModel;
  total: number;
}

function BracketHeader({ title = "评审", task, bracket, total }: HeaderProps) {
  const { champion, current, completed } = bracket;
  return (
    <div className="mb-3 flex min-w-0 items-center gap-2">
      <GitMerge aria-hidden="true" size={16} className="shrink-0 rotate-90 text-muted-foreground" />
      <h2 className="m-0 min-w-0 truncate text-[13px] leading-5 font-semibold" title={title}>
        {title}
      </h2>
      {task && (
        <span title={task} className="min-w-0 flex-1 truncate text-muted-foreground">
          {task}
        </span>
      )}
      <output className="ml-auto flex max-w-[65%] shrink-0 items-center gap-2.5 text-xs text-muted-foreground">
        {current.judging && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-sm bg-trail/10 px-1.5 py-0.5 text-[11px] leading-4 text-trail-strong">
            <LoaderCircle
              aria-hidden="true"
              size={11}
              className="animate-spin [animation-duration:calc(3*var(--ui-duration-slow))] motion-reduce:animate-none"
            />
            评审中
          </span>
        )}
        <span className="min-w-0 truncate tabular-nums" title={champion?.name}>
          {champion ? `${champion.name} 获胜` : `${current.stage} · ${completed}/${total}`}
        </span>
      </output>
    </div>
  );
}

function useBracket({ contenders, verdicts, judging }: JudgeBracketProps) {
  const [pin, setPin] = useState<Pick<BracketMatch, "round" | "index"> | null>(null);
  const bracket = useMemo(
    () => buildBracket({ contenders, verdicts, judging }),
    [contenders, verdicts, judging],
  );
  const match = pin && bracket?.rounds[pin.round]?.[pin.index];
  const pinned = match?.pair.some(Boolean) ? match : undefined;
  const select = (next: BracketMatch | null) => {
    setPin(next && next !== pinned ? { round: next.round, index: next.index } : null);
  };
  return { bracket, pinned, select };
}

export function JudgeBracket({
  contenders,
  verdicts,
  judging,
  judge,
  task,
  onPick,
  title,
  className,
  ...rest
}: JudgeBracketProps) {
  const { bracket, pinned, select } = useBracket({ contenders, verdicts, judging });
  const detailsId = useId();
  const count = contenders.length;
  const root = { ...rest, "data-slot": "judge-bracket", className: cn(bracketShell, className) };
  if (!bracket)
    return (
      <div {...root}>
        <output>请提供 2、4、8 或 16 份候选方案。</output>
      </div>
    );
  const selected = pinned ?? bracket.current;
  return (
    <div {...root}>
      <style>{bracketStyles}</style>
      <BracketHeader title={title} task={task} bracket={bracket} total={count - 1} />
      <BracketBoard
        {...bracket}
        label={`${count} 份候选方案${judge ? `，由${judge}评审` : ""}`}
        detailsId={detailsId}
        selected={selected}
        pinned={Boolean(pinned)}
        onSelect={select}
      />
      <BracketDetail id={detailsId} match={selected} judge={judge} onPick={onPick} />
    </div>
  );
}
