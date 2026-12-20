"use client";

import { cn } from "@matt-ui/utils";
import { useId, useMemo, type ReactNode } from "react";
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "../data-state/index.js";
import { DEFAULT_AGENT_CONSENSUS_LABELS } from "./agent-consensus.labels.js";
import { ConsensusLines } from "./agent-consensus.lines.js";
import { tallyConsensus, type ConsensusResult } from "./agent-consensus.model.js";
import { AgentChoice, AnswerCard, DecisionStatus, Dissent } from "./agent-consensus.parts.js";
import type {
  AgentConsensusBaseProps,
  AgentConsensusData,
  AgentConsensusLabels,
  AgentConsensusProps,
  ConsensusOption,
} from "./agent-consensus.types.js";
import { agentConsensusVariants, consensusMotion } from "./agent-consensus.variants.js";

const defaultNumberFormat = new Intl.NumberFormat();
const defaultFormatValue = (count: number) => defaultNumberFormat.format(count);

function nativeSectionProps<TSource>(props: AgentConsensusProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    question: _question,
    quorum: _quorum,
    palette: _palette,
    formatValue: _formatValue,
    labels: _labels,
    onOptionSelect: _onOptionSelect,
    className: _className,
    ...rest
  } = props;
  return rest;
}

const sectionName = (title: ReactNode, question: ReactNode, fallback: string, id: string) => {
  const titleText = typeof title === "string" ? title : fallback;
  const questionText = typeof question === "string" ? question : "";
  return `${questionText ? `${titleText}：${questionText}` : titleText} ${id}`;
};

interface VotingBoardProps {
  result: ConsensusResult;
  formatValue: (count: number) => string;
  labels: AgentConsensusLabels;
  onOptionSelect?: (option: ConsensusOption) => void;
}

const VotingBoard = ({ result, formatValue, labels, onOptionSelect }: VotingBoardProps) => (
  <div
    data-slot="consensus-board"
    className="mt-[18px] grid grid-cols-1 items-center gap-y-3.5 @min-[540px]:grid-cols-[168px_minmax(0,1fr)_216px]"
  >
    <ul
      data-slot="consensus-agents"
      aria-label={labels.agentsList}
      className="m-0 grid min-w-0 list-none gap-1.5 p-0"
    >
      {result.ballots.map((ballot) => (
        <AgentChoice key={ballot.agent.id} ballot={ballot} labels={labels} />
      ))}
    </ul>
    <ConsensusLines result={result} />
    <ul
      data-slot="consensus-options"
      aria-label={labels.optionsList}
      className="m-0 grid min-w-0 list-none gap-2.5 p-0"
    >
      {result.answers.map((answer) => (
        <AnswerCard
          key={answer.option.id}
          answer={answer}
          winner={result.winner}
          formatValue={formatValue}
          labels={labels}
          onOptionSelect={onOptionSelect}
        />
      ))}
    </ul>
  </div>
);

const ConsensusHeader = ({
  title,
  question,
  status,
  result,
  round,
  formatValue,
  labels,
}: {
  title: ReactNode;
  question: ReactNode;
  status: string;
  result: ConsensusResult | undefined;
  round: number | undefined;
  formatValue: (count: number) => string;
  labels: AgentConsensusLabels;
}) => (
  <div data-slot="consensus-header" className="flex min-h-5 items-center gap-2">
    <span
      className="min-w-0 truncate font-semibold"
      title={typeof title === "string" ? title : undefined}
    >
      {title}
    </span>
    {question && (
      <span
        className="hidden min-w-0 truncate text-muted-foreground @min-[540px]:inline"
        title={typeof question === "string" ? question : undefined}
      >
        {question}
      </span>
    )}
    {status === "success" && result && (
      <DecisionStatus result={result} round={round} formatValue={formatValue} labels={labels} />
    )}
  </div>
);

const ConsensusBody = ({
  props,
  status,
  result,
  formatValue,
  labels,
}: {
  props: AgentConsensusBaseProps;
  status: DataStatus;
  result: ConsensusResult | undefined;
  formatValue: (count: number) => string;
  labels: AgentConsensusLabels;
}) => (
  <DataState
    status={status}
    error={props.error}
    onRetry={props.onRetry}
    loadingState={props.loadingState}
    emptyState={props.emptyState}
    errorState={props.errorState}
    labels={labels}
  >
    {result && (
      <>
        <VotingBoard
          result={result}
          formatValue={formatValue}
          labels={labels}
          onOptionSelect={props.onOptionSelect}
        />
        <Dissent ballots={result.dissent} labels={labels} />
      </>
    )}
  </DataState>
);

export function AgentConsensus<TSource = AgentConsensusData>(props: AgentConsensusProps<TSource>) {
  const id = useId();
  const data = useAdaptedData(props);
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_CONSENSUS_LABELS, ...props.labels }),
    [props.labels],
  );
  const title = props.title ?? labels.defaultTitle;
  const quorum = props.quorum ?? 0.5;
  const formatValue = props.formatValue ?? defaultFormatValue;
  const isEmpty = !data || data.agents.length === 0 || data.options.length === 0;
  const status = resolveDataStatus(props.status, isEmpty);
  const result = useMemo(
    () => (data ? tallyConsensus(data, quorum, props.palette) : undefined),
    [data, quorum, props.palette],
  );

  return (
    <section
      data-slot="agent-consensus"
      data-status={status}
      aria-busy={status === "loading" || undefined}
      aria-label={sectionName(title, props.question, labels.defaultTitle, id)}
      className={cn(agentConsensusVariants, props.className)}
      {...nativeSectionProps(props)}
    >
      <div className="px-4 py-3.5">
        <ConsensusHeader
          title={title}
          question={props.question}
          status={status}
          result={result}
          round={data?.round}
          formatValue={formatValue}
          labels={labels}
        />
        <ConsensusBody
          props={props}
          status={status}
          result={result}
          formatValue={formatValue}
          labels={labels}
        />
      </div>
      <style>{consensusMotion}</style>
    </section>
  );
}
