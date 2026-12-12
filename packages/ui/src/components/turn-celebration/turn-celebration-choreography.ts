/**
 * TurnCelebration 的编排推导模块：播放窗口、确定性伪随机、星座布局与余烬相位。
 *
 * 这些推导只消费 variants 里的时序常量、产出纯数据（坐标、相位表），
 * 与 Tailwind 类名和关键帧文本（留在 variants）是两件事，因此独立成模块。
 * 关键不变量：一切随机性都由 seed（turnId 派生）决定，
 * 重渲染不洗牌、SSR 水合不失配。
 */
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

/* ---------- 播放窗口推导 ---------- */

/** steps 变体的播放窗口：最后一个徽章翻转完毕，再留余烬飘散的尾巴 */
export const stepsPlayMs = (stepCount: number): number =>
  TC_STEP_FIRST_MS + Math.max(0, stepCount - 1) * TC_STEP_STAGGER_MS + TC_STEP_FLIP_MS + 700;

/**
 * constellation 变体的播放窗口：最后一段连线描完、末节点点亮后再留一拍。
 * 星座网络是「完成的作品」常驻不撤，一次性的是描画过程本身。
 */
export const constellationPlayMs = (stepCount: number): number =>
  TC_EDGE_FIRST_MS +
  Math.max(0, stepCount - 1) * TC_EDGE_STAGGER_MS +
  TC_EDGE_DRAW_MS +
  TC_NODE_POP_MS +
  240;

/* ---------- 确定性伪随机：同一 turnId 每次渲染布局一致，SSR 安全 ---------- */

/**
 * 由 turnId 派生的稳定伪随机序列（xorshift32）。
 * 粒子相位与节点布局不允许随父组件重渲染而洗牌，
 * 也不能依赖 Math.random 导致 SSR 水合失配。
 */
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

/* ---------- constellation 布局 ---------- */

/** 星座坐标空间：viewBox="0 0 100 44"，非等比拉伸，描边以 vector-effect 保持锐利 */
export interface ConstellationPoint {
  x: number;
  y: number;
}

/** 节点所在的纵向泳道：决定步骤标签避让到节点的哪一侧 */
export type ConstellationLane = "high" | "low";

export interface ConstellationNode extends ConstellationPoint {
  lane: ConstellationLane;
}

export interface ConstellationLayout {
  /** 底部中枢：编排者所在的位置 */
  hub: ConstellationPoint;
  /** 按 x 排序后的节点链：连线沿 hub → n0 → n1 … 逐段描画 */
  nodes: ConstellationNode[];
  /** 每段连线的端点对（长度 = nodes.length） */
  edges: { from: ConstellationPoint; to: ConstellationPoint }[];
  /** 星光粒子：位置、大小与错峰延迟 */
  sparkles: { x: number; y: number; size: number; delayMs: number; durationMs: number }[];
}

/** 横向展开比例：节点带在 12%~88% 之间散布，留出边缘呼吸 */
const X_MIN = 12;
const X_SPAN = 76;
/** 上泳道的纵向中心与抖动幅度（坐标系高度 44） */
const HIGH_LANE_Y = 8;
const HIGH_LANE_JITTER = 3.5;
/** 下泳道：与上泳道拉开足够高差，折线才有「星座」的起伏感 */
const LOW_LANE_Y = 21;
const LOW_LANE_JITTER = 3;
/** 中枢位置：底部居中 */
const HUB: ConstellationPoint = { x: 50, y: 40 };

/**
 * 计算星座布局：节点在上下两条泳道间锯齿散布并按 x 排序连成链，
 * 中枢在底部居中，连线逐段（中枢 → 链首 → 链尾）描画。
 * 锯齿分布刻意拉开高差——节点挤在一条横带里时连线近乎共线，
 * 既不似星座也让步骤标签无处避让。
 * 全部坐标由 seed 决定，同一回合的布局稳定一致。
 */
export const constellationLayout = (count: number, seed: string): ConstellationLayout => {
  const rand = createSeededRandom(seed);
  const scattered = Array.from({ length: count }, (_, i) => {
    const high = i % 2 === 0;
    const baseY = high ? HIGH_LANE_Y : LOW_LANE_Y;
    const jitter = high ? HIGH_LANE_JITTER : LOW_LANE_JITTER;
    return {
      x: X_MIN + ((i + 0.35 + rand() * 0.3) / count) * X_SPAN,
      y: baseY + (rand() - 0.5) * 2 * jitter,
      lane: (high ? "high" : "low") as ConstellationLane,
    };
  });
  // oxlint-disable-next-line unicorn/no-array-sort -- tsconfig lib 目标为 ES2022，克隆后使用 sort 保持兼容
  const nodes: ConstellationNode[] = [...scattered].sort((a, b) => a.x - b.x);
  const chain = [HUB, ...nodes];
  const edges = nodes.map((to, i) => ({ from: chain[i] ?? HUB, to }));
  const sparkles = Array.from({ length: TC_SPARKLE_COUNT }, (_, i) => ({
    x: 6 + rand() * 88,
    y: 2 + rand() * 30,
    size: 1.6 + rand() * 1.8,
    delayMs: TC_EDGE_FIRST_MS + 160 + Math.round(rand() * 700) + i * 36,
    durationMs: 900 + Math.round(rand() * 500),
  }));
  return { hub: HUB, nodes, edges, sparkles };
};

/* ---------- 余烬相位 ---------- */

export interface EmberPhase {
  /** 归属步骤序号（粒子自该徽章升起） */
  stepIndex: number;
  /** 相对徽章中心的水平偏移（px） */
  offsetX: number;
  /** 升起过程中的水平漂移（px） */
  driftX: number;
  /** 粒子直径（px） */
  size: number;
  /** 开始延迟（毫秒）：锚定归属步骤的勾选描画时刻并加抖动 */
  delayMs: number;
  /** 漂浮时长（毫秒） */
  durationMs: number;
}

/**
 * 余烬相位表：总数克制在 6~10 个，轮转分配到各步骤，
 * 相位由 seed 决定（重渲染不洗牌、SSR 不失配）。
 */
export const emberPhases = (stepCount: number, seed: string): EmberPhase[] => {
  const count = Math.min(TC_EMBER_MAX, Math.max(TC_EMBER_MIN, stepCount * 2));
  const rand = createSeededRandom(`${seed}:ember`);
  return Array.from({ length: count }, (_, i) => {
    const stepIndex = i % stepCount;
    const stepCheckMs = TC_STEP_FIRST_MS + stepIndex * TC_STEP_STAGGER_MS + TC_STEP_FLIP_MS * 0.52;
    return {
      stepIndex,
      offsetX: (rand() - 0.5) * 14,
      driftX: (rand() - 0.5) * 22,
      size: 2 + rand() * 1.8,
      delayMs: Math.round(stepCheckMs + rand() * 320),
      durationMs: Math.round(TC_EMBER_MS + rand() * 500),
    };
  });
};
