import { cn } from "@matt-ui/utils";
import { useId } from "react";
import { ConsensusLines } from "./agent-consensus.lines.js";
import { tallyConsensus, type ConsensusResult } from "./agent-consensus.model.js";
import { AgentChoice, AnswerCard, DecisionStatus, Dissent } from "./agent-consensus.parts.js";
import type { AgentConsensusProps } from "./agent-consensus.types.js";
import { agentConsensusVariants, consensusMotion } from "./agent-consensus.variants.js";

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
