"use client";

/**
 * DecisionInbox：白卡列表承载一组等待快速拍板的决策。
 * 每项给出两个快捷答案；回答后被选答案原地变为绿色确认，其余内容淡出，
 * 约一秒后整行折叠收起、计数递减，全部答完进入空态。确认期间可撤回。
 */
import { cn } from "@matt-ui/utils";
import { TriangleAlert } from "lucide-react";
import { useId, useState } from "react";
import type { ReactNode } from "react";
import { DecisionRow, EmptyState } from "./decision-inbox.parts.js";
import type { ChooseHandler } from "./decision-inbox.parts.js";
import type { DecisionInboxItem, DecisionInboxProps } from "./decision-inbox.types.js";
import { decisionInboxVariants } from "./decision-inbox.variants.js";
import { useDecisionAnswers } from "./use-decision-inbox.js";
import type { DecisionInboxAnswer } from "./use-decision-inbox.js";

const PixelSparkle = ({ className }: { className?: string }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 12 12"
    className={cn("size-3 motion-safe:animate-pulse", className)}
  >
    <path
      fill="currentColor"
      d="M5 0h2v3h3v2H7v2h3v2H7v3H5V9H2V7h3V5H2V3h3V0Z"
      fillRule="evenodd"
    />
  </svg>
);

const CountRow = ({ waiting, description }: { waiting: number; description?: string }) => (
  <header className="flex items-center gap-2 border-b border-solid border-border/70 px-4 py-2.5 dark:border-white/8">
    <TriangleAlert aria-hidden="true" className="size-3.5 shrink-0 text-amber-500" />
    <h2 className="m-0 text-xs font-medium text-foreground tabular-nums">
      {waiting > 0 ? `${waiting} 条等待你的输入` : "没有待处理的决策"}
    </h2>
    {description && <p className="m-0 truncate text-[11px] text-muted-foreground">{description}</p>}
    <span className="ml-auto inline-flex shrink-0 items-center">
      <PixelSparkle className="text-info" />
    </span>
  </header>
);

const DecisionList = ({
  decisions,
  answers,
  onChoose,
  onUndo,
}: {
  decisions: DecisionInboxItem[];
  answers: { [decisionId: string]: DecisionInboxAnswer };
  onChoose: ChooseHandler;
  onUndo: (decisionId: string) => void;
}) => (
  <>
    {decisions.map((decision) => {
      const answer = answers[decision.id];
      if (answer?.phase === "done") return null;
      return (
        <DecisionRow
          key={decision.id}
          decision={decision}
          answer={answer}
          onChoose={onChoose}
          onUndo={onUndo}
        />
      );
    })}
    {decisions.every((decision) => answers[decision.id]?.phase === "done") && <EmptyState />}
  </>
);

export const DecisionInbox = ({
  decisions,
  title = "待你决定",
  description,
  onDecide,
  onAnswer,
  onUndo,
  onCustomAnswer,
  className,
  ...props
}: DecisionInboxProps) => {
  const { answers, choose, undo } = useDecisionAnswers({
    onDecide,
    onAnswer,
    onUndo,
    onCustomAnswer,
  });
  const [announcement, setAnnouncement] = useState<ReactNode>("");

  const answeredCount = decisions.filter((decision) => answers[decision.id] !== undefined).length;
  const waiting = decisions.length - answeredCount;

  const chooseAndAnnounce = (
    decisionId: string,
    optionId: string,
    label: string,
    customText?: string,
  ) => {
    setAnnouncement(`已选择：${label}`);
    choose(decisionId, optionId, label, customText);
  };

  const landmarkId = useId();

  return (
    <section
      data-slot="decision-inbox"
      aria-label={`${title} ${landmarkId}`}
      className={cn(decisionInboxVariants(), className)}
      {...props}
    >
      <div className="overflow-hidden rounded-2xl border border-solid border-border/75 bg-card shadow-sm dark:border-white/10">
        <CountRow waiting={waiting} description={description} />
        <DecisionList
          decisions={decisions}
          answers={answers}
          onChoose={chooseAndAnnounce}
          onUndo={undo}
        />
        <output className="sr-only">{announcement}</output>
      </div>
    </section>
  );
};
