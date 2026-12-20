"use client";

import { ContextMap, Menu, type ContextMapData, type ContextMapView } from "@matt-ui/ui";
import { ChevronDown, RotateCcw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { AGENT_TURNS, buildAgentSession, MAP_AGENTS, type MapAgent } from "./data";

const capacity = (agent: MapAgent) => `${agent.limit / 1000}k`;

function AgentMenu({ agent, select }: { agent: MapAgent; select: (value: string) => void }) {
  return (
    <Menu
      align="start"
      className="min-w-56"
      items={[
        {
          type: "radio-group",
          id: "context-agent",
          value: agent.id,
          onValueChange: select,
          items: MAP_AGENTS.map((item) => ({
            id: item.id,
            radioValue: item.id,
            icon: item.icon,
            label: (
              <span className="inline-flex items-center gap-2">
                {item.name}
                <span className="text-xs text-muted-foreground">{item.model}</span>
              </span>
            ),
            shortcut: capacity(item),
          })),
        },
      ]}
      trigger={
        <button
          type="button"
          aria-label={`切换智能体：${agent.name} ${capacity(agent)}`}
          className="inline-flex h-7 min-w-0 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-card px-2 text-[13px] text-muted-foreground shadow-xs outline-none hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring"
        >
          {agent.icon}
          <span className="truncate">{agent.name}</span>
          <span className="rounded-sm bg-foreground/5 px-1.5 text-[11px] leading-[18px] tabular-nums">
            {capacity(agent)}
          </span>
          <ChevronDown size={12} aria-hidden="true" />
        </button>
      }
    />
  );
}

function useSession(agent: MapAgent) {
  const last = AGENT_TURNS[agent.id]!.length;
  const [step, setStep] = useState(1);
  const [playing, setPlaying] = useState(true);
  const [view, setView] = useState<ContextMapView>("after");
  const [snapshot, setSnapshot] = useState<number>();
  const compacting = step === last + 1;
  const complete = step > last + 1;

  useEffect(() => {
    if (complete || (!playing && !compacting)) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced && !compacting) return;
    const timer = window.setTimeout(
      () => setStep(step + 1),
      compacting ? (reduced ? 0 : 900) : 2800,
    );
    return () => window.clearTimeout(timer);
  }, [step, playing, compacting, complete]);

  const session = buildAgentSession(agent, snapshot ?? Math.min(step, last));
  const blocks = compacting
    ? session.before.map((block) => ({
        ...block,
        compacting: block.kind === "chat" || block.kind === "result",
      }))
    : session.before;

  return {
    blocks,
    compacting,
    complete,
    view,
    setView,
    compaction: complete ? session : null,
    canAdd: step < last,
    add: () => {
      setPlaying(false);
      setStep(step + 1);
    },
    compact: () => {
      setSnapshot(step);
      setStep(last + 1);
    },
    reset: () => {
      setSnapshot(undefined);
      setStep(1);
      setView("after");
      setPlaying(true);
    },
  };
}

const CONTROL_BTN =
  "inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-md border border-border bg-card px-2 text-xs text-muted-foreground shadow-xs outline-none hover:bg-secondary hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:shadow-none";

function AgentMap({ agent, select }: { agent: MapAgent; select: (id: string) => void }) {
  const demo = useSession(agent);
  const data = useMemo<ContextMapData>(
    () => ({ limit: agent.limit, blocks: demo.blocks, compaction: demo.compaction }),
    [agent.limit, demo.blocks, demo.compaction],
  );
  return (
    <div className="flex w-full max-w-[680px] flex-col gap-3">
      <ContextMap
        data={data}
        agentSelector={<AgentMenu agent={agent} select={select} />}
        view={demo.view}
        onViewChange={demo.setView}
      />
      <div className="flex flex-wrap items-center justify-end gap-1.5">
        {!demo.complete && (
          <>
            <button
              type="button"
              className={CONTROL_BTN}
              disabled={!demo.canAdd}
              onClick={demo.add}
            >
              添加一轮对话
            </button>
            <button
              type="button"
              className={CONTROL_BTN}
              disabled={demo.compacting}
              onClick={demo.compact}
            >
              {demo.compacting ? "正在压缩…" : "立即压缩"}
            </button>
          </>
        )}
        <button type="button" aria-label="重新播放" className={CONTROL_BTN} onClick={demo.reset}>
          <RotateCcw size={13} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export default function ContextMapBasicDemo() {
  const [id, select] = useState(MAP_AGENTS[0]!.id);
  const agent = MAP_AGENTS.find((item) => item.id === id)!;
  return <AgentMap key={id} agent={agent} select={select} />;
}
