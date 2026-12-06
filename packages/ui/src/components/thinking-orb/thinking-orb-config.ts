/**
 * ThinkingOrb 的 9 种认知态流体参数与色温预设：
 * 围绕通透瓷白、晴空天蓝、冰川青与温和语义渐变构建，并支持状态间指数插值过渡。
 */
import type { ThinkingOrbState } from "./thinking-orb.types.js";

/** 归一化 RGB 颜色元组（0–1），可直接传入 WebGL Uniform 或换算为 CSS 颜色 */
export type RgbUnit = readonly [number, number, number];

export interface OrbFluidConfig {
  /** 深层流体暗部基色（决定球体立体纵深） */
  deepRgb: [number, number, number];
  /** 中层流光主色（决定丝绸云雾氛围） */
  midRgb: [number, number, number];
  /** 顶层珠光高光色（模拟云雾受光面） */
  lightRgb: [number, number, number];
  /** 流体旋转推进速度 */
  flowSpeed: number;
  /** 域扭曲强度（控制丝带折叠丰富度） */
  warp: number;
  /** 噪声空间尺度（越大纹理越细腻） */
  scale: number;
  /** 呼吸脉冲频率 */
  pulseFreq: number;
  /** 呼吸振幅强度 */
  pulseAmp: number;
  /** 边缘菲涅尔辉光强度 */
  rimGlow: number;
}

const hex = (r: number, g: number, b: number): [number, number, number] => [
  r / 255,
  g / 255,
  b / 255,
];

const BASE_FLUID: Omit<OrbFluidConfig, "deepRgb" | "midRgb" | "lightRgb"> = {
  flowSpeed: 0.72,
  warp: 1.08,
  scale: 1.85,
  pulseFreq: 1.15,
  pulseAmp: 0.028,
  rimGlow: 0.78,
};

const makePreset = (
  deepRgb: [number, number, number],
  midRgb: [number, number, number],
  lightRgb: [number, number, number],
  overrides?: Partial<Omit<OrbFluidConfig, "deepRgb" | "midRgb" | "lightRgb">>,
): OrbFluidConfig => ({
  ...BASE_FLUID,
  deepRgb,
  midRgb,
  lightRgb,
  ...overrides,
});

/** 9 种认知态的通透光学流体预设 */
export const ORB_FLUID_CONFIGS: Record<ThinkingOrbState, OrbFluidConfig> = {
  working: makePreset(hex(28, 78, 178), hex(114, 176, 250), hex(244, 250, 255), {
    flowSpeed: 0.78,
    warp: 1.15,
    scale: 1.85,
    pulseFreq: 1.25,
    pulseAmp: 0.032,
  }),
  searching: makePreset(hex(12, 92, 148), hex(56, 189, 248), hex(236, 253, 255), {
    flowSpeed: 1.05,
    warp: 1.28,
    scale: 2.15,
    pulseFreq: 1.65,
    pulseAmp: 0.036,
    rimGlow: 0.86,
  }),
  solving: makePreset(hex(30, 52, 132), hex(96, 134, 242), hex(238, 244, 255), {
    flowSpeed: 0.92,
    warp: 1.38,
    scale: 2.25,
    pulseFreq: 1.5,
    pulseAmp: 0.025,
  }),
  listening: makePreset(hex(37, 99, 215), hex(147, 197, 253), hex(246, 251, 255), {
    flowSpeed: 0.64,
    warp: 0.96,
    scale: 1.65,
    pulseFreq: 1.9,
    pulseAmp: 0.048,
    rimGlow: 0.88,
  }),
  connecting: makePreset(hex(54, 65, 86), hex(152, 168, 192), hex(248, 250, 252), {
    flowSpeed: 0.84,
    warp: 1.05,
    scale: 1.95,
    pulseFreq: 1.35,
    pulseAmp: 0.026,
    rimGlow: 0.72,
  }),
  weaving: makePreset(hex(15, 110, 108), hex(56, 206, 190), hex(240, 253, 250), {
    flowSpeed: 0.86,
    warp: 1.42,
    scale: 2.08,
    pulseFreq: 1.15,
    pulseAmp: 0.03,
  }),
  composing: makePreset(hex(168, 86, 22), hex(245, 180, 74), hex(255, 251, 236), {
    flowSpeed: 0.72,
    warp: 1.12,
    scale: 1.82,
    pulseFreq: 1.05,
    pulseAmp: 0.032,
  }),
  breathing: makePreset(hex(72, 92, 122), hex(168, 194, 224), hex(246, 250, 255), {
    flowSpeed: 0.36,
    warp: 0.82,
    scale: 1.58,
    pulseFreq: 0.65,
    pulseAmp: 0.022,
    rimGlow: 0.68,
  }),
  shaping: makePreset(hex(12, 118, 82), hex(74, 212, 158), hex(238, 253, 246), {
    flowSpeed: 0.8,
    warp: 1.3,
    scale: 2.0,
    pulseFreq: 1.2,
    pulseAmp: 0.034,
  }),
};

export const cloneOrbFluidConfig = (state: ThinkingOrbState): OrbFluidConfig => {
  const src = ORB_FLUID_CONFIGS[state] ?? ORB_FLUID_CONFIGS.working;
  return {
    ...src,
    deepRgb: [...src.deepRgb],
    midRgb: [...src.midRgb],
    lightRgb: [...src.lightRgb],
  };
};

const lerpTuple = (
  cur: [number, number, number],
  target: readonly [number, number, number],
  k: number,
) => {
  cur[0] += (target[0] - cur[0]) * k;
  cur[1] += (target[1] - cur[1]) * k;
  cur[2] += (target[2] - cur[2]) * k;
};

export const lerpOrbFluidConfig = (cur: OrbFluidConfig, target: OrbFluidConfig, k: number) => {
  lerpTuple(cur.deepRgb, target.deepRgb, k);
  lerpTuple(cur.midRgb, target.midRgb, k);
  lerpTuple(cur.lightRgb, target.lightRgb, k);
  cur.flowSpeed += (target.flowSpeed - cur.flowSpeed) * k;
  cur.warp += (target.warp - cur.warp) * k;
  cur.scale += (target.scale - cur.scale) * k;
  cur.pulseFreq += (target.pulseFreq - cur.pulseFreq) * k;
  cur.pulseAmp += (target.pulseAmp - cur.pulseAmp) * k;
  cur.rimGlow += (target.rimGlow - cur.rimGlow) * k;
};

export const rgbUnitToCss = (rgb: RgbUnit, alpha = 1): string =>
  `rgba(${Math.round(rgb[0] * 255)}, ${Math.round(rgb[1] * 255)}, ${Math.round(rgb[2] * 255)}, ${alpha})`;
