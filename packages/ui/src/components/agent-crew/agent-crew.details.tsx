"use client";

import { Popover } from "@base-ui/react/popover";
import { cn } from "@matt-ui/utils";
import { ArrowUp, MessageSquare, X } from "lucide-react";
import { type Ref, useEffect, useRef, useState } from "react";
import { crewActionLabel, crewTokens } from "./agent-crew.model.js";
import type {
  AgentCrewBaseProps,
  AgentCrewLabels,
  CrewAction,
  CrewAgent,
} from "./agent-crew.types.js";

interface CrewDetailsProps {
  agent: CrewAgent;
  onSteer: AgentCrewBaseProps["onSteer"];
  formatCost: (amount: number) => string;
  formatValue: (value: number) => string;
  labels: AgentCrewLabels;
}

const crewDetailFocus =
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
const crewDetailButton = cn(
  "box-border inline-flex h-7 cursor-pointer items-center justify-center gap-1 rounded-md border border-solid border-border bg-card px-1.5 py-0 font-sans text-xs font-medium text-foreground hover:bg-accent [@media(pointer:coarse)]:h-9",
  crewDetailFocus,
);

const CrewDetailHeader = ({ agent, labels }: { agent: CrewAgent; labels: AgentCrewLabels }) => (
  <div className="flex flex-col items-start gap-1.5">
    <div className="flex w-full items-center justify-between gap-2">
      <Popover.Title
        title={agent.name}
        className="m-0 min-w-0 truncate text-[13px] leading-4 font-semibold"
      >
        {agent.name}
      </Popover.Title>
      <Popover.Close
        aria-label={labels.closeDetail}
        className={cn(
          "-mr-1 inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground hover:bg-accent hover:text-foreground [@media(pointer:coarse)]:size-9",
          crewDetailFocus,
        )}
      >
        <X aria-hidden="true" className="size-3.5" />
      </Popover.Close>
    </div>
    {agent.task && (
      <p title={agent.task} className="m-0 line-clamp-3 leading-relaxed">
        <span className="sr-only">{labels.assignedTaskSr}</span>
        {agent.task}
      </p>
    )}
    {agent.model && (
      <span className="box-border inline-flex max-w-full items-center gap-1.5 rounded-md bg-muted px-1.5 py-1 text-[11px] font-medium">
        {agent.modelLogo != null && (
          <span aria-hidden="true" className="flex shrink-0 [&_img]:size-3.5 [&_svg]:size-3.5">
            {agent.modelLogo}
          </span>
        )}
        <span className="min-w-0">{agent.model}</span>
      </span>
    )}
  </div>
);

const validCrewMeasure = (value: number | undefined): value is number =>
  value !== undefined && Number.isFinite(value) && value >= 0;

// 只让耗时单元格随时钟刷新，后台标签页恢复时按时间戳校正。
const CrewElapsed = ({ agent, emptyValue }: { agent: CrewAgent; emptyValue: string }) => {
  const { started, ended, status } = agent;
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!validCrewMeasure(started) || ended !== undefined) return;
    const tick = () => setNow(Date.now());
    tick();
    if (status !== "active") return;
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [started, ended, status]);

  const end = ended ?? now;
  if (!validCrewMeasure(started) || !validCrewMeasure(end)) return emptyValue;
  const seconds = Math.max(0, Math.floor((end - started) / 1000));
  if (seconds >= 86400)
    return Math.floor(seconds / 86400) + "d " + Math.floor((seconds % 86400) / 3600) + "h";
  if (seconds >= 3600)
    return Math.floor(seconds / 3600) + "h " + Math.floor((seconds % 3600) / 60) + "m";
  if (seconds >= 60) return Math.floor(seconds / 60) + "m " + (seconds % 60) + "s";
  return seconds + "s";
};

const CrewDetailUsage = ({
  agent,
  formatCost,
  formatValue,
  labels,
}: Pick<CrewDetailsProps, "agent" | "formatCost" | "formatValue" | "labels">) => {
  const cost = validCrewMeasure(agent.cost) ? formatCost(agent.cost) : labels.emptyValue;
  const hasTokens =
    validCrewMeasure(agent.context) &&
    validCrewMeasure(agent.contextLimit) &&
    agent.contextLimit > 0;
  return (
    <dl className="m-0 grid grid-cols-3 gap-1 border-0 border-y border-solid border-border py-2 text-[11px] text-muted-foreground">
      <div>
        <dt>{labels.elapsed}</dt>
        <dd className="m-0 mt-0.5 font-medium text-foreground tabular-nums">
          <CrewElapsed agent={agent} emptyValue={labels.emptyValue} />
        </dd>
      </div>
      <div>
        <dt>{labels.cost}</dt>
        <dd className="m-0 mt-0.5 font-medium text-foreground tabular-nums">{cost}</dd>
      </div>
      <div>
        <dt>{labels.tokens}</dt>
        <dd className="m-0 mt-0.5 font-medium text-foreground tabular-nums">
          {hasTokens ? formatValue(crewTokens(agent)) : labels.emptyValue}
        </dd>
      </div>
    </dl>
  );
};

const CrewDetailContext = ({ agent, labels }: { agent: CrewAgent; labels: AgentCrewLabels }) => (
  <>
    {agent.tools && agent.tools.length > 0 && (
      <div>
        <span className="text-[11px] text-muted-foreground">{labels.tools}</span>
        <ul className="m-0 mt-1 flex list-none flex-wrap gap-x-2 gap-y-1 p-0">
          {agent.tools.map((tool, index) => (
            <li key={index} className="inline-flex min-w-0 items-center gap-1">
              <span aria-hidden="true" className="flex shrink-0 [&_img]:size-3 [&_svg]:size-3">
                {tool.logo}
              </span>
              <span className="min-w-0">{tool.name}</span>
            </li>
          ))}
        </ul>
      </div>
    )}
    {agent.last && (
      <div>
        <span className="text-[11px] text-muted-foreground">{labels.lastHandoff}</span>
        <p
          className="m-0 mt-0.5 line-clamp-3 leading-relaxed"
          title={agent.last.from + "：" + agent.last.text}
        >
          <strong className="font-medium">{agent.last.from}</strong>：<span>{agent.last.text}</span>
        </p>
      </div>
    )}
  </>
);

const crewDetailActions: Record<CrewAgent["status"], readonly Exclude<CrewAction, "message">[]> = {
  active: ["pause", "stop"],
  paused: ["resume"],
  waiting: ["approve", "decline"],
  failed: ["retry"],
  idle: [],
  done: [],
};

const CrewMessageForm = ({
  onSend,
  labels,
}: {
  onSend: (message: string) => void;
  labels: AgentCrewLabels;
}) => {
  const input = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState("");
  const message = draft.trim();
  useEffect(() => input.current?.focus(), []);
  return (
    <form
      className="m-0 flex items-center gap-1.5"
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        if (message) onSend(message);
      }}
    >
      <input
        ref={input}
        aria-label={labels.messageLabel}
        placeholder={labels.messagePlaceholder}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        className={cn(
          "box-border h-7 min-w-0 flex-1 rounded-md border border-solid border-border-strong bg-background px-2 py-0 font-sans text-xs text-foreground placeholder:text-muted-foreground",
          crewDetailFocus,
        )}
      />
      <button
        type="submit"
        aria-label={labels.send}
        disabled={!message}
        className={cn(
          crewDetailButton,
          "w-7 shrink-0 border-0 bg-primary p-0 text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50",
        )}
      >
        <ArrowUp aria-hidden="true" className="size-3.5" />
      </button>
    </form>
  );
};

const CrewDetailControls = ({
  agent,
  onSteer,
  writing,
  toggle,
  trigger,
  labels,
}: {
  agent: CrewAgent;
  onSteer: NonNullable<CrewDetailsProps["onSteer"]>;
  writing: boolean;
  toggle: () => void;
  trigger: Ref<HTMLButtonElement>;
  labels: AgentCrewLabels;
}) => (
  <div className="flex flex-wrap gap-1.5">
    <button
      ref={trigger}
      type="button"
      aria-expanded={writing}
      className={crewDetailButton}
      onClick={toggle}
    >
      <MessageSquare aria-hidden="true" className="size-3" />
      {labels.sendMessage}
    </button>
    {crewDetailActions[agent.status].map((action) => (
      <button
        key={action}
        type="button"
        className={crewDetailButton}
        onClick={() => onSteer(agent, action)}
      >
        {crewActionLabel(action, labels)}
      </button>
    ))}
  </div>
);

const CrewDetailPanel = ({ agent, formatCost, formatValue, onSteer, labels }: CrewDetailsProps) => {
  const [writing, setWriting] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const closeMessage = () => {
    setWriting(false);
    trigger.current?.focus();
  };
  return (
    <div
      className="flex min-w-0 flex-col gap-2.5 [overflow-wrap:anywhere]"
      onKeyDownCapture={(event) => {
        if (!onSteer || !writing || event.key !== "Escape" || event.nativeEvent.isComposing) return;
        event.preventDefault();
        event.stopPropagation();
        closeMessage();
      }}
    >
      <CrewDetailHeader agent={agent} labels={labels} />
      <CrewDetailUsage
        agent={agent}
        formatCost={formatCost}
        formatValue={formatValue}
        labels={labels}
      />
      <CrewDetailContext agent={agent} labels={labels} />
      {onSteer && (
        <CrewDetailControls
          agent={agent}
          onSteer={onSteer}
          writing={writing}
          trigger={trigger}
          toggle={() => setWriting(!writing)}
          labels={labels}
        />
      )}
      {onSteer && writing && (
        <CrewMessageForm
          labels={labels}
          onSend={(message) => {
            closeMessage();
            onSteer(agent, "message", message);
          }}
        />
      )}
    </div>
  );
};

export const CrewDetails = (props: CrewDetailsProps) => (
  <CrewDetailPanel key={props.agent.id} {...props} />
);
