// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { Check } from "lucide-react";
import { type ComponentProps, type ReactNode, useId, useLayoutEffect, useRef } from "react";

export const agentConsensusVariants =
  "@container box-border w-full min-w-0 rounded-2xl bg-card font-sans text-[13px] leading-5 text-card-foreground shadow-sm ring-1 ring-border [&_*]:box-border";
export const consensusColors = [255, 294, 359, 55, 178].map(
  (hue) => `oklch(from var(--ui-primary,var(--primary)) calc(l + 0.07) c ${hue})`,
);
export const consensusBadge =
  "inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md bg-success/10 px-1.5 py-0.5 text-[11px] font-medium leading-4 text-success";
export const consensusMotion = `
@keyframes ui-consensus-reveal {from{clip-path:inset(-2px 100% -2px -2px)}to{clip-path:inset(-2px)}}
@keyframes ui-consensus-enter {from{opacity:0;transform:translateY(3px)}}
@keyframes ui-consensus-think {50%{opacity:.25}}
@media (prefers-reduced-motion:no-preference){
  [data-slot="consensus-lines"] path {
    transition:opacity var(--ui-duration-normal);
    animation:ui-consensus-reveal calc(var(--ui-duration-slow) + var(--ui-duration-fast)) var(--ui-ease-out);
  }
  [data-slot="agent-consensus"] [data-arrival] {animation:ui-consensus-enter var(--ui-duration-normal) var(--ui-ease-out)}
  [data-slot="agent-consensus"] [data-thinking] {animation:ui-consensus-think calc(3 * var(--ui-duration-slow)) ease-in-out infinite}
}`;
export interface ConsensusAgent {
  id: string;
  name: string;
  color?: string;
}

export interface ConsensusOption {
  id: string;
  label: string;
  detail?: string;
  icon?: ReactNode;
}

export interface ConsensusVote {
  agent: string;
  option?: string;
  reason?: string;
}

export interface AgentConsensusProps extends Omit<ComponentProps<"section">, "children"> {
  agents: readonly ConsensusAgent[];
  options: readonly ConsensusOption[];
  votes: readonly ConsensusVote[];
  quorum?: number;
  round?: number;
  question?: string;
}
// 两列均以中线为原点，横向缩放不改变行间距和线宽。
const center = (height: number, count: number, index: number, stride: number) =>
  height / 2 + (index - (count - 1) / 2) * stride;

const lineEnd = (ballot: Ballot, answer: Answer, count: number, height: number) => {
  const size = answer.voters.length;
  const spread = Math.min(5, 32 / Math.max(1, size - 1));
  return center(height, count, answer.index, 68) + (ballot.position - (size - 1) / 2) * spread;
};

const curve = (y: number, end: number) => `M0 ${y} C100 ${y} 124 ${end} 224 ${end}`;

// 部分浏览器不支持过渡 SVG 的 d 属性。连续改票从上一帧的实际位置继续。
const VoteLine = ({
  y,
  end,
  color,
  minority,
}: {
  y: number;
  end: number;
  color: string;
  minority: boolean;
}) => {
  const ref = useRef<SVGPathElement>(null);
  const position = useRef(end);
  useLayoutEffect(() => {
    const path = ref.current;
    const from = position.current;
    if (!path || from === end) return;
    const duration = Number.parseFloat(getComputedStyle(path).animationDuration) * 1000;
    if (!duration || !path.getClientRects().length) {
      position.current = end;
      return;
    }
    const start = performance.now();
    let frame: number;
    const draw = (now: number) => {
      const t = Math.max(0, Math.min(1, (now - start) / duration));
      position.current = from + (end - from) * t * t * (3 - 2 * t);
      path.setAttribute("d", curve(y, position.current));
      if (t < 1) frame = requestAnimationFrame(draw);
    };
    draw(start);
    return () => cancelAnimationFrame(frame);
  }, [y, end]);
  return (
    <path
      ref={ref}
      d={curve(y, end)}
      stroke={color}
      strokeWidth={1.4}
      vectorEffect="non-scaling-stroke"
      strokeLinecap="round"
      strokeDasharray={minority ? "2 3" : undefined}
      opacity={minority ? 0.55 : 0.9}
    />
  );
};

const ConsensusLines = ({ result }: { result: ConsensusResult }) => {
  const { ballots, answers, winner } = result;
  const height = Math.max(ballots.length * 42 - 6, answers.length * 68 - 10);
  return (
    <svg
      data-slot="consensus-lines"
      aria-hidden="true"
      className="hidden w-full overflow-visible @min-[540px]:block"
      height={height}
      viewBox={`0 0 224 ${height}`}
      preserveAspectRatio="none"
      fill="none"
    >
      {ballots.map((ballot) => {
        const { agent, index, answer, color } = ballot;
        if (!answer) return null;
        const y = center(height, ballots.length, index, 42);
        const end = lineEnd(ballot, answer, answers.length, height);
        const minority = !!winner && answer !== winner;
        return <VoteLine key={agent.id} y={y} end={end} color={color} minority={minority} />;
      })}
    </svg>
  );
};
interface Answer {
  option: ConsensusOption;
  index: number;
  voters: Ballot[];
}
interface Ballot {
  agent: ConsensusAgent;
  index: number;
  color: string;
  answer: Answer | undefined;
  position: number;
  reason: string | undefined;
}

const consensusAnswer = (answers: Answer[], total: number, quorum: number) => {
  let best: Answer | undefined;
  let high = 0;
  for (const answer of answers) {
    const count = answer.voters.length;
    if (count < high) continue;
    best = count > high ? answer : undefined;
    high = count;
  }
  return best && high / total > quorum ? best : undefined;
};

const tallyConsensus = (
  agents: readonly ConsensusAgent[],
  options: readonly ConsensusOption[],
  votes: readonly ConsensusVote[],
  quorum: number,
) => {
  const answers = options.map<Answer>((option, index) => ({ option, index, voters: [] }));
  const byId = new Map<string | undefined, Answer>();
  for (const answer of answers) byId.set(answer.option.id, answer);
  const latest = new Map<string, ConsensusVote>();
  for (const vote of votes) latest.set(vote.agent, vote);
  let answered = 0;
  const ballots = agents.map<Ballot>((agent, index) => {
    const vote = latest.get(agent.id);
    const answer = byId.get(vote?.option);
    const ballot = {
      agent,
      index,
      color: agent.color ?? consensusColors[index % consensusColors.length]!,
      answer,
      position: answer?.voters.length ?? 0,
      reason: vote?.reason,
    };
    if (answer) {
      answer.voters.push(ballot);
      answered++;
    }
    return ballot;
  });
  const winner = consensusAnswer(answers, agents.length, quorum);
  const dissent = winner ? ballots.filter((b) => b.answer && b.answer !== winner && b.reason) : [];
  return { answers, ballots, answered, winner, dissent };
};

type ConsensusResult = ReturnType<typeof tallyConsensus>;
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

const AgentChoice = ({ ballot }: { ballot: Ballot }) => {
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

const AnswerCard = ({ answer, winner }: { answer: Answer; winner: Answer | undefined }) => {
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

const DecisionStatus = ({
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

const Dissent = ({ ballots }: { ballots: Ballot[] }) => (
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
const VotingBoard = ({ result }: { result: ConsensusResult }) => (
  <div className="mt-[18px] grid grid-cols-1 items-center gap-y-3.5 @min-[540px]:grid-cols-[168px_minmax(0,1fr)_216px]">
    <ul aria-label="智能体" className="m-0 grid min-w-0 list-none gap-1.5 p-0">
      {result.ballots.map((ballot) => (
        <AgentChoice key={ballot.agent.id} ballot={ballot} />
      ))}
    </ul>
    <ConsensusLines result={result} />
    <ul aria-label="候选方案" className="m-0 grid min-w-0 list-none gap-2.5 p-0">
      {result.answers.map((answer) => (
        <AnswerCard key={answer.option.id} answer={answer} winner={result.winner} />
      ))}
    </ul>
  </div>
);

export const AgentConsensus = ({
  agents,
  options,
  votes,
  quorum = 0.5,
  round,
  question,
  title = "共识",
  className,
  ...props
}: AgentConsensusProps) => {
  const id = useId();
  const result = tallyConsensus(agents, options, votes, quorum);
  return (
    <section
      data-slot="agent-consensus"
      aria-label={`${question ? `${title}：${question}` : title} ${id}`}
      className={cn(agentConsensusVariants, className)}
      {...props}
    >
      <div className="px-4 py-3.5">
        <div className="flex min-h-5 items-center gap-2">
          <span className="min-w-0 truncate font-semibold" title={title}>
            {title}
          </span>
          {question && (
            <span
              className="hidden min-w-0 truncate text-muted-foreground @min-[540px]:inline"
              title={question}
            >
              {question}
            </span>
          )}
          <DecisionStatus result={result} round={round} />
        </div>
        {agents.length > 0 && options.length > 0 && <VotingBoard result={result} />}
        <Dissent ballots={result.dissent} />
      </div>
      <style>{consensusMotion}</style>
    </section>
  );
};
