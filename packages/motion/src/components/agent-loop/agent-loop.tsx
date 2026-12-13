"use client";

import { useMemo, useRef } from "react";
import { cn } from "@matt-ui/utils";
import { LoopArtifacts } from "./agent-loop.artifacts.js";
import { LoopDetail } from "./agent-loop.detail.js";
import { LoopHeader } from "./agent-loop.header.js";
import { LoopArcs } from "./agent-loop.loops.js";
import {
  loopCount,
  loopId,
  loopIteration,
  loopSummary,
  loopTime,
  loopTokens,
  validLoops,
} from "./agent-loop.model.js";
import { useLoopSelection, useStacked, type Opened } from "./agent-loop.selection.js";
import { LoopSteps } from "./agent-loop.steps.js";
import { loopStates } from "./agent-loop.variants.js";
import type { AgentLoopProps, LoopBack, LoopStep } from "./agent-loop.types.js";

function useLoopState(steps: LoopStep[], loops: LoopBack[]) {
  const valid = useMemo(() => validLoops(steps, loops), [steps, loops]);
  const runs = useMemo(() => {
    const map = new Map(steps.map((step) => [step.id, 1]));
    for (const loop of valid) map.set(loop.to, (map.get(loop.to) ?? 1) + loopCount(loop));
    return map;
  }, [steps, valid]);
  return { valid, runs, ...loopSummary(steps) };
}

function LoopBoard(props: {
  steps: LoopStep[];
  runs: Map<string, number>;
  loops: LoopBack[];
  stacked: boolean;
  activeLoop?: string;
  active?: string;
  open: ReturnType<typeof useLoopSelection>["open"];
}) {
  const board = useRef<HTMLDivElement>(null);
  return (
    <div ref={board} className={cn("flex", props.stacked ? "items-stretch gap-2" : "flex-col")}>
      <LoopSteps
        steps={props.steps}
        runs={props.runs}
        stacked={props.stacked}
        selectedId={props.active}
        onOpen={(step, element) => props.open({ step }, element)}
      />
      <LoopArcs
        steps={props.steps}
        loops={props.loops}
        board={board}
        stacked={props.stacked}
        activeLoop={props.activeLoop}
        selectedId={props.active}
        onOpen={(loop, element) => props.open({ loop }, element)}
      />
    </div>
  );
}

function LoopTail(props: {
  artifacts: AgentLoopProps["artifacts"];
  steps: LoopStep[];
  loops: LoopBack[];
  runs: Map<string, number>;
  formatTime: (ms: number) => string;
  active?: string;
  open: ReturnType<typeof useLoopSelection>["open"];
  opened: Opened | null;
  close: () => void;
  children?: AgentLoopProps["children"];
}) {
  return (
    <>
      <LoopArtifacts
        artifacts={props.artifacts ?? []}
        steps={props.steps}
        selectedId={props.active}
        onOpen={(artifact, element) => props.open({ artifact }, element)}
      />
      {props.children}
      {props.opened ? (
        <LoopDetail
          selection={props.opened.selection}
          anchor={props.opened.anchor}
          steps={props.steps}
          loops={props.loops}
          runs={props.runs}
          formatTime={props.formatTime}
          onClose={props.close}
        />
      ) : null}
    </>
  );
}

function selectedId(opened: Opened | null): string | undefined {
  if (!opened) return undefined;
  if ("step" in opened.selection) return opened.selection.step.id;
  if ("loop" in opened.selection) return loopId(opened.selection.loop);
  return opened.selection.artifact.id;
}

function LoopContent({
  props,
  root,
}: {
  props: AgentLoopProps;
  root: React.RefObject<HTMLDivElement | null>;
}) {
  const formatTime = props.formatTime ?? loopTime;
  const stacked = useStacked(root);
  const { opened, open, close } = useLoopSelection(root, props.onSelect);
  const { valid, runs, totals, status, running } = useLoopState(props.steps, props.loops ?? []);
  const active = selectedId(opened);
  return (
    <>
      <LoopHeader
        title={props.title ?? "Agent loop"}
        subtitle={props.subtitle}
        logo={props.logo}
        iteration={props.iteration ?? loopIteration(valid)}
        time={formatTime(totals.time)}
        tokens={loopTokens(totals.tokens)}
        status={status}
        running={running?.label}
      />
      <LoopBoard
        steps={props.steps}
        runs={runs}
        loops={valid}
        stacked={stacked}
        activeLoop={props.activeLoop}
        active={active}
        open={open}
      />
      <LoopTail
        artifacts={props.artifacts}
        steps={props.steps}
        loops={valid}
        runs={runs}
        formatTime={formatTime}
        active={active}
        open={open}
        opened={opened}
        close={close}
      >
        {props.children}
      </LoopTail>
    </>
  );
}

export function AgentLoop(props: AgentLoopProps) {
  const {
    steps: _s,
    loops: _l,
    artifacts: _a,
    activeLoop: _al,
    title: _t,
    subtitle: _st,
    logo: _lg,
    iteration: _it,
    onSelect: _os,
    children: _c,
    formatTime: _ft,
    className,
    ...rest
  } = props;
  const root = useRef<HTMLDivElement>(null);
  return (
    <section
      ref={root}
      data-slot="agent-loop"
      className={cn(loopStates.shell, className)}
      {...rest}
    >
      <LoopContent props={props} root={root} />
    </section>
  );
}
