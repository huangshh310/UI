import type { ReactNode } from "react";
import { cn } from "@matt-ui/utils";
import { statusBadge, statusLabel } from "./agent-loop.art.js";
import { loopStates } from "./agent-loop.variants.js";
import type { LoopStatus } from "./agent-loop.types.js";

interface HeaderProps {
  title: string;
  subtitle?: string;
  logo?: ReactNode;
  iteration: number;
  time: string;
  tokens: string;
  status: LoopStatus;
  running?: string;
}

export function LoopHeader(props: HeaderProps) {
  const badge = statusLabel(props.status) + (props.running ? " · " + props.running : "");
  return (
    <header className={loopStates.header}>
      <h2 className={loopStates.title}>{props.title}</h2>
      {props.logo ? (
        <span
          className="inline-flex shrink-0 items-center text-foreground/80 [&_svg]:size-3.5"
          aria-hidden="true"
        >
          {props.logo}
        </span>
      ) : null}
      {props.subtitle ? <span className={loopStates.subtitle}>{props.subtitle}</span> : null}
      <span className={loopStates.stats}>
        <span>Iteration {props.iteration}</span>
        {props.time ? <span>{props.time}</span> : null}
        {props.tokens ? <span>{props.tokens} tokens</span> : null}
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
    </header>
  );
}
