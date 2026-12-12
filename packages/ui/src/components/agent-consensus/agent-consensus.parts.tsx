import { cn } from "@matt-ui/utils";
import { Check } from "lucide-react";
import type { Answer, Ballot, ConsensusResult } from "./agent-consensus.model.js";
import { consensusBadge } from "./agent-consensus.variants.js";

const patterns = [367, 175, 431, 237, 186];
const pixels = Array.from({ length: 9 }, (_, index) => 1 << index);
const AgentMark = ({ ballot }: { ballot: Ballot }) => {
  const pattern = patterns[ballot.index % patterns.length]!;
  return (
    <span
      aria-hidden="true"
      className="grid size-3 shrink-0 grid-cols-3 gap-px"
      style={{ color: ballot.color }}
    >
      {pixels.map((bit, i) => (
        <span
          key={bit}
          className={pattern & bit ? "bg-current" : undefined}
          data-thinking={!ballot.answer || undefined}
          style={{ animationDelay: `calc(${i} * var(--ui-duration-instant))` }}
        />
      ))}
    </span>
  );
};

export const AgentChoice = ({ ballot }: { ballot: Ballot }) => {
  const { agent, answer, color } = ballot;
  return (
    <li className="relative flex h-[36px] min-w-0 items-center gap-2 rounded-xl bg-muted/60 px-3">
      <AgentMark ballot={ballot} />
      <span className="min-w-0 truncate font-medium" title={agent.name}>
        {agent.name}
      </span>
      <span
        className="ml-auto max-w-[52%] truncate text-right text-xs text-muted-foreground @min-[540px]:sr-only"
        title={answer?.option.label}
      >
        <span className="sr-only">：</span>
        {answer?.option.label ?? "思考中"}
      </span>
      {answer && (
        <span
          aria-hidden="true"
          data-arrival=""
          className="absolute -right-[3px] hidden size-1.5 rounded-full bg-current ring-1 ring-card @min-[540px]:block"
          style={{ color }}
        />
      )}
    </li>
  );
};

const VoteCount = ({ voters }: { voters: Ballot[] }) => (
  <span className="inline-flex min-w-0 items-center gap-1.5">
    {voters.length > 0 && (
      <span aria-hidden="true" className="flex max-w-12 gap-0.5 overflow-hidden">
        {voters.map(({ agent, color }) => (
          <span
            key={agent.id}
            data-arrival=""
            className="h-[11px] w-[3px] shrink-0 rounded-full bg-current"
            style={{ color }}
          />
        ))}
      </span>
    )}
    <span className="shrink-0 tabular-nums">{voters.length} 票</span>
  </span>
);

const OptionDetail = ({ option }: { option: Answer["option"] }) => (
  <span className="flex min-w-0 items-center gap-1">
    {option.icon && (
      <span aria-hidden="true" className="flex shrink-0 [&_svg]:size-3.5">
        {option.icon}
      </span>
    )}
    {option.detail && (
      <span className="truncate" title={option.detail}>
        {option.detail}
      </span>
    )}
  </span>
);

export const AnswerCard = ({ answer, winner }: { answer: Answer; winner: Answer | undefined }) => {
  const { option, voters } = answer;
  const won = answer === winner;
  return (
    <li
      data-consensus={won}
      className={cn(
        "relative flex h-[58px] min-w-0 flex-col justify-center gap-1 rounded-xl border border-solid border-border bg-card px-3 transition-shadow duration-(--ui-duration-normal)",
        won ? "shadow-sm" : "shadow-xs",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "absolute top-1/2 -left-1 hidden size-1.5 -translate-y-1/2 rounded-full border border-solid ring-2 ring-card @min-[540px]:block",
          won ? "border-success bg-success" : "border-input bg-card",
        )}
      />
      <div className="flex h-5 items-center justify-between gap-1">
        <span
          title={option.label}
          className={cn(
            "min-w-0 truncate font-medium transition-colors duration-(--ui-duration-normal)",
            winner && !won && "text-muted-foreground",
          )}
        >
          {option.label}
        </span>
        {won && (
          <span data-arrival="" className={consensusBadge}>
            达成共识
          </span>
        )}
      </div>
      <div className="flex items-center justify-between gap-2 text-xs leading-4 text-muted-foreground">
        <VoteCount voters={voters} />
        <OptionDetail option={option} />
      </div>
    </li>
  );
};

const ProgressRing = ({ ratio }: { ratio: number }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    className="size-3.5 shrink-0 -rotate-90"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <circle cx={8} cy={8} r={6} opacity=".25" />
    <circle
      cx={8}
      cy={8}
      r={6}
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - ratio}
      className="transition-[stroke-dashoffset] duration-(--ui-duration-slow)"
    />
  </svg>
);

const decisionText = (
  { ballots, answers, winner, answered }: ConsensusResult,
  round: number | undefined,
) => {
  const total = ballots.length;
  if (!total) return "等待智能体加入";
  if (!answers.length) return "暂无候选方案";
  if (winner) return `${winner.voters.length}/${total} 赞同`;
  if (answered === total) return "未达成共识";
  return `${round === undefined ? "" : `第 ${round} 轮 · `}${answered}/${total} 已回答`;
};

export const DecisionStatus = ({
  result,
  round,
}: {
  result: ConsensusResult;
  round: number | undefined;
}) => {
  const { ballots, answers, winner, answered } = result;
  const pending = answered < ballots.length && answers.length > 0;
  return (
    <output
      aria-live="polite"
      className={cn(
        "ml-auto tabular-nums",
        winner
          ? consensusBadge
          : "inline-flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground",
      )}
    >
      {winner ? (
        <Check aria-hidden="true" className="size-3" strokeWidth={2.5} />
      ) : (
        pending && <ProgressRing ratio={answered / ballots.length} />
      )}
      {decisionText(result, round)}
    </output>
  );
};

export const Dissent = ({ ballots }: { ballots: Ballot[] }) => (
  <div
    className={cn(
      "grid motion-safe:transition-[grid-template-rows] motion-safe:duration-(--ui-duration-slow)",
      ballots.length ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
    )}
  >
    <div className="min-w-0 overflow-hidden">
      {ballots.length > 0 && (
        <ul aria-label="异议" className="m-0 mt-3.5 grid list-none gap-1.5 p-0">
          {ballots.map((ballot) => (
            <li
              key={ballot.agent.id}
              data-arrival=""
              className="flex min-h-9 items-start gap-2 rounded-lg px-3 py-2 text-xs leading-5"
              style={{
                backgroundColor: `color-mix(in oklab,${ballot.color} 8%,transparent)`,
                color: `color-mix(in oklab,${ballot.color} 44%,var(--ui-foreground,var(--foreground)))`,
              }}
            >
              <span className="mt-1">
                <AgentMark ballot={ballot} />
              </span>
              <span className="min-w-0 [overflow-wrap:anywhere]">
                <strong className="font-medium">{ballot.agent.name}</strong> 持异议：{ballot.reason}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  </div>
);
