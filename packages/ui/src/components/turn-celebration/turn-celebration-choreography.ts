import {
  TC_EDGE_DRAW_MS,
  TC_EDGE_FIRST_MS,
  TC_EDGE_STAGGER_MS,
  TC_EMBER_MAX,
  TC_EMBER_MIN,
  TC_EMBER_MS,
  TC_NODE_POP_MS,
  TC_SPARKLE_COUNT,
  TC_STEP_FIRST_MS,
  TC_STEP_FLIP_MS,
  TC_STEP_STAGGER_MS,
} from "./turn-celebration.variants.js";

export const stepDelay = (index: number) => TC_STEP_FIRST_MS + index * TC_STEP_STAGGER_MS;
export const edgeDelay = (index: number) => TC_EDGE_FIRST_MS + index * TC_EDGE_STAGGER_MS;

export const stepsPlayMs = (stepCount: number): number =>
  stepDelay(Math.max(0, stepCount - 1)) + TC_STEP_FLIP_MS + TC_EMBER_MS;

export const constellationPlayMs = (stepCount: number): number =>
  edgeDelay(Math.max(0, stepCount - 1)) + TC_EDGE_DRAW_MS + TC_NODE_POP_MS;

// 粒子相位在服务端、客户端和重渲染时保持一致。
export const createSeededRandom = (seed: string): (() => number) => {
  let state = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    state = Math.imul(state ^ seed.charCodeAt(i), 16777619);
  }
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return ((state >>> 0) % 10000) / 10000;
  };
};

export interface ConstellationPoint {
  x: number;
  y: number;
}

export type ConstellationLane = "high" | "low";

export interface ConstellationNode extends ConstellationPoint {
  lane: ConstellationLane;
}

export interface ConstellationLayout {
  hub: ConstellationPoint;
  nodes: ConstellationNode[];
  edges: { from: ConstellationPoint; to: ConstellationPoint }[];
  sparkles: { x: number; y: number; size: number; delayMs: number; durationMs: number }[];
}

const HUB: ConstellationPoint = { x: 50, y: 12 };

export const constellationLayout = (count: number, seed: string): ConstellationLayout => {
  const rand = createSeededRandom(seed);
  const nodes = Array.from({ length: count }, (_, i): ConstellationNode => {
    const x = ((i + 0.5) / count) * 100;
    const high = Math.abs(x - HUB.x) > 25;
    return { x, y: high ? 34 : 38, lane: high ? "high" : "low" };
  });
  const edges = nodes.map((to) => ({ from: HUB, to }));
  const sparkles = Array.from({ length: TC_SPARKLE_COUNT }, (_, i) => ({
    x: 5 + ((i + rand()) / TC_SPARKLE_COUNT) * 90,
    y: 3 + rand() * 27,
    size: 5 + rand() * 7,
    delayMs: Math.round(TC_EDGE_FIRST_MS + rand() * 500),
    durationMs: 600 + Math.round(rand() * 200),
  }));
  return { hub: HUB, nodes, edges, sparkles };
};

export interface EmberPhase {
  stepIndex: number;
  offsetX: number;
  driftX: number;
  size: number;
  delayMs: number;
  durationMs: number;
}

export const emberPhases = (stepCount: number, seed: string): EmberPhase[] => {
  if (!stepCount) return [];
  const count = Math.min(TC_EMBER_MAX, Math.max(TC_EMBER_MIN, stepCount * 2));
  const rand = createSeededRandom(`${seed}:ember`);
  return Array.from({ length: count }, (_, i) => {
    const stepIndex = i % stepCount;
    const side = Math.floor(i / stepCount) % 2 === 0 ? -1 : 1;
    return {
      stepIndex,
      offsetX: side * 6,
      driftX: side * (6 + rand() * 12),
      size: 4 + rand() * 5,
      delayMs: Math.round(stepDelay(stepIndex) + TC_STEP_FLIP_MS * 0.3 + rand() * 90),
      durationMs: Math.round(TC_EMBER_MS + rand() * 160),
    };
  });
};
