"use client";

import { RunControls, type RunQueueItem, type RunStatus, type RunSteer } from "@matt-ui/motion";
import { useCallback, useEffect, useRef, useState } from "react";

const FULL_ANSWER =
  "第一天：从杨公堤与茅家埠出发，避开断桥人流，午后到龙井村品春茶。\n\n第二天：上午逛良渚古城遗址公园，傍晚回到小河直街晚餐与散步。\n\n第三天：乘高铁一日往返乌镇西栅，重点看水上集市与染坊。\n\n第四天：留给法喜寺与南宋御街，顺路带些现烤桂花糕返程。";

const FOLLOWUP_ANSWER =
  "三月杭州多阵雨，建议携带折叠伞、轻便防风外套与防滑徒步鞋，室内备选可优先安排中国丝绸博物馆与浙江美术馆。";

interface TurnState {
  prompt?: string;
  target: string;
  cursor: number;
  status: RunStatus;
  steers: RunSteer[];
  took: number;
}

const INITIAL_TURN: TurnState = {
  prompt: "规划三月杭州四日游，偏爱美食与冷门步道，安排一天周边短途。",
  target: FULL_ANSWER,
  cursor: 28,
  status: "running",
  steers: [],
  took: 0,
};

function useDemoLoop(
  status: RunStatus,
  queueLen: number,
  onTick: () => void,
  onDequeue: () => void,
) {
  useEffect(() => {
    if (status !== "running") return;
    const timer = window.setInterval(onTick, 140);
    return () => window.clearInterval(timer);
  }, [status, onTick]);

  useEffect(() => {
    if (status !== "done" || queueLen === 0) return;
    const timer = window.setTimeout(onDequeue, 1200);
    return () => window.clearTimeout(timer);
  }, [status, queueLen, onDequeue]);
}

export function RunControlsBasic() {
  const [turn, setTurn] = useState<TurnState>(INITIAL_TURN);
  const [queue, setQueue] = useState<RunQueueItem[]>([
    { id: "q-pack", text: "补充三月雨季行李清单" },
  ]);
  const seqRef = useRef(1);

  const startTurn = useCallback((prompt: string, target: string) => {
    setTurn({ prompt, target, cursor: 0, status: "running", steers: [], took: 0 });
  }, []);

  const tick = useCallback(() => {
    setTurn((t) =>
      t.cursor >= t.target.length
        ? { ...t, status: "done" }
        : { ...t, cursor: Math.min(t.target.length, t.cursor + 3), took: t.took + 0.14 },
    );
  }, []);

  const dequeue = useCallback(() => {
    setQueue((prev) => {
      const [head, ...rest] = prev;
      if (head) startTurn(head.text, FOLLOWUP_ANSWER);
      return rest;
    });
  }, [startTurn]);

  useDemoLoop(turn.status, queue.length, tick, dequeue);

  return (
    <RunControls
      agent={{ id: "trip-planner", name: "行程助手" }}
      prompt={turn.prompt}
      answer={turn.target.slice(0, turn.cursor)}
      status={turn.status}
      steers={turn.steers}
      queue={queue}
      context={Math.min(0.92, 0.34 + (turn.cursor / Math.max(1, turn.target.length)) * 0.24)}
      took={Math.max(1, Math.round(turn.took))}
      onStop={() => setTurn((t) => ({ ...t, status: "stopped" }))}
      onResume={() => setTurn((t) => ({ ...t, status: "running" }))}
      onRetry={() => startTurn(turn.prompt ?? INITIAL_TURN.prompt!, turn.target)}
      onDismiss={() =>
        setTurn({ target: FULL_ANSWER, cursor: 0, status: "idle", steers: [], took: 0 })
      }
      onSend={(text) => startTurn(text, FULL_ANSWER)}
      onSteer={(text) => setTurn((t) => ({ ...t, steers: [...t.steers, { at: t.cursor, text }] }))}
      onQueue={(text) => setQueue((p) => [...p, { id: `q-${++seqRef.current}`, text }])}
      onUnqueue={(id) => setQueue((p) => p.filter((item) => item.id !== id))}
    />
  );
}
