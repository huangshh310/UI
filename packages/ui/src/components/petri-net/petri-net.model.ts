import type { PetriNetProps, PetriTransition } from "./petri-net.types.js";
import { petriAgentColors, type petriStates } from "./petri-net.variants.js";

export type PetriPhase = "starting" | "working" | "sending";
export type PetriStatus = keyof typeof petriStates;
export type PetriSurface = NonNullable<PetriNetProps["surface"]>;

export interface PetriState {
  tokens: Map<string, number>;
  active: Map<string, PetriPhase>;
  done: Set<string>;
  queue: string[][];
  paused: boolean;
  round: number;
  last?: string;
}

export type PetriAction =
  | { type: "toggle" }
  | { type: "reset"; initial: PetriState }
  | { type: "start" | "advance"; step: PetriTransition };

export function initialPetriState({ places, transitions, run }: PetriNetProps): PetriState {
  const ids = new Set(transitions.map((step) => step.id));
  const queue: string[][] = [];
  for (const entry of run ?? []) {
    const batch = typeof entry === "string" ? [entry] : entry;
    const known = batch.filter((id) => ids.has(id));
    if (known.length) queue.push(known);
  }
  return {
    tokens: new Map(places.map((place) => [place.id, Math.max(0, Math.floor(place.tokens ?? 0))])),
    active: new Map(),
    done: new Set(),
    queue,
    paused: false,
    round: 0,
  };
}

export interface PetriStepModel extends PetriTransition {
  colorClass: string;
  required: number[];
}

export function buildPetriSteps(transitions: readonly PetriTransition[]) {
  const steps = new Map<string, PetriStepModel>();
  const colors = new Map<string, string>();
  for (const step of transitions) {
    const agent = step.agent?.id;
    if (agent && !colors.has(agent)) {
      colors.set(agent, petriAgentColors[colors.size % petriAgentColors.length]!);
    }
    // 同一库所可以有多条弧，第 n 条弧需要第 n 枚令牌。
    const counts = new Map<string, number>();
    const required = step.inputs.map((id) => {
      const weight = (counts.get(id) ?? 0) + 1;
      counts.set(id, weight);
      return weight;
    });
    const colorClass = (agent && colors.get(agent)) || "text-muted-foreground";
    steps.set(step.id, { ...step, colorClass, required });
  }
  return steps;
}

export function petriInputReady(step: PetriStepModel, index: number, state: PetriState) {
  return (state.tokens.get(step.inputs[index]!) ?? 0) >= step.required[index]!;
}

export function petriReadyCount(step: PetriStepModel, state: PetriState) {
  let ready = 0;
  for (let index = 0; index < step.inputs.length; index++) {
    if (petriInputReady(step, index, state)) ready++;
  }
  return ready;
}

export function petriStatus(step: PetriTransition, state: PetriState, ready: number): PetriStatus {
  const phase = state.active.get(step.id);
  if (phase) return phase;
  if (ready === step.inputs.length) return step.person ? "approval" : "ready";
  return state.done.has(step.id) ? "done" : "waiting";
}

// 手动执行计划中的步骤也计入该轮进度，只抵扣一次，以支持环路。
function claimPetriStep(queue: string[][], id: string) {
  const group = queue.findIndex((batch) => batch.includes(id));
  if (group < 0) return queue;
  const next = queue.slice();
  const batch = queue[group]!.slice();
  batch.splice(batch.indexOf(id), 1);
  next[group] = batch;
  return next;
}

function startPetriStep(state: PetriState, step: PetriTransition): PetriState {
  // 点击和定时任务走同一个原子检查，避免两个并行步骤重复取走最后一枚令牌。
  if (state.active.has(step.id)) return state;
  const tokens = new Map(state.tokens);
  for (const id of step.inputs) {
    const count = tokens.get(id);
    if (!count) return state;
    tokens.set(id, count - 1);
  }
  return {
    ...state,
    tokens,
    active: new Map(state.active).set(step.id, "starting"),
    queue: claimPetriStep(state.queue, step.id),
    last: undefined,
  };
}

function advancePetriStep(state: PetriState, step: PetriTransition): PetriState {
  const phase = state.active.get(step.id);
  if (!phase) return state;
  const active = new Map(state.active);
  if (phase !== "sending") {
    active.set(step.id, phase === "starting" ? "working" : "sending");
    return { ...state, active };
  }
  active.delete(step.id);
  const tokens = new Map(state.tokens);
  for (const id of step.outputs) {
    const count = tokens.get(id);
    if (count !== undefined) tokens.set(id, count + 1);
  }
  let queue = state.queue;
  if (!active.size && queue[0]?.length === 0) {
    const next = queue.findIndex((batch) => batch.length > 0);
    queue = next < 0 ? [] : queue.slice(next);
  }
  return { ...state, active, tokens, done: new Set(state.done).add(step.id), queue, last: step.id };
}

export function petriReducer(state: PetriState, action: PetriAction): PetriState {
  switch (action.type) {
    case "reset":
      return { ...action.initial, round: state.round + 1, paused: state.paused };
    case "toggle":
      return { ...state, paused: !state.paused };
    case "start":
      return startPetriStep(state, action.step);
    case "advance":
      return advancePetriStep(state, action.step);
  }
}
