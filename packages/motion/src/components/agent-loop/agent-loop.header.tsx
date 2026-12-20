import type { ReactNode } from "react";
import { cn } from "@matt-ui/utils";
import { statusBadge, statusLabel } from "./agent-loop.art.js";
import { loopStates } from "./agent-loop.variants.js";
import type { AgentLoopLabels, LoopStatus } from "./agent-loop.types.js";

interface HeaderProps {
  titleId: string;
  title: ReactNode;
  subtitle?: ReactNode;
  logo?: ReactNode;
  showStats: boolean;
  iteration: number;
  time: string;
  tokens: string;
  status: LoopStatus;
  running?: string;
  labels: AgentLoopLabels;
}

export function LoopHeader(props: HeaderProps) {
  const { labels } = props;
  const badge = statusLabel(props.status, labels) + (props.running ? ` · ${props.running}` : "");
  return (
    <header data-slot="agent-loop-header" className={loopStates.header}>
      <h2 id={props.titleId} className={loopStates.title}>
        {props.title}
      </h2>
      {props.logo ? (
        <span
          className="inline-flex shrink-0 items-center text-foreground/80 [&_svg]:size-3.5"
          aria-hidden="true"
        >
          {props.logo}
        </span>
      ) : null}
      {props.subtitle ? <span className={loopStates.subtitle}>{props.subtitle}</span> : null}
      {props.showStats ? (
        <>
          <span data-slot="agent-loop-stats" className={loopStates.stats}>
            <span>{labels.iteration(props.iteration)}</span>
            {props.time ? <span>{props.time}</span> : null}
            {props.tokens ? <span>{labels.tokens(props.tokens)}</span> : null}
            <span className={statusBadge(props.status)}>
              <span
                aria-hidden="true"
                className={cn(
                  "size-1.5 rounded-full bg-current",
                  props.status === "running" && "animate-pulse motion-reduce:animate-none",
                )}
              />
              {badge}
            </span>
          </span>
          <span aria-live="polite" className="sr-only">
            {badge}
          </span>
        </>
      ) : null}
    </header>
  );
}
