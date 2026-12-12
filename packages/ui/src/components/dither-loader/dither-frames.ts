/**
 * DitherLoader 的帧预渲染：Bayer 4×4 有序抖动生成旋转消散的像素圆环。
 *
 * 原理：圆环上每个像素格按其相对头部弧的角距离得到一个强度
 * （头部实心 1，沿尾部线性衰减到 0），强度与 Bayer 4×4 阈值矩阵逐格比较，
 * 超过阈值的格点亮。阈值空间交织，尾部不是整段变暗而是碎裂成
 * 棋盘状消散的像素屑——这正是抖动矩阵的美学特征。
 * 16 帧各把头部弧推进 1/16 圈，在构建期一次性算好，运行时零开销。
 */
import { DITHER_FRAME_COUNT, DITHER_GRID } from "./dither-loader.variants.js";

/** 圆环带的内外半径（格为单位，以格心到网格中心计） */
const RING_INNER = 2.8;
const RING_OUTER = 5.6;
/** 头部实心弧的角宽（度） */
const HEAD_SOLID_DEG = 90;
/** 尾部衰减弧的角宽（度）：超出此弧的像素格完全熄灭 */
const TAIL_FADE_DEG = 220;
/** 衰减曲线的幂次：小于 1 让尾部前段保持较高密度，碎裂更绵长 */
const TAIL_FADE_POWER = 0.7;

/** Bayer 4×4 有序抖动矩阵（0–15），空间交织保证碎裂均匀 */
const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
] as const;

/** 帧内的一个像素矩形：x/y 为左上角，w 为横向合并的连续格数 */
export interface DitherRect {
  x: number;
  y: number;
  w: number;
}

const TAU = Math.PI * 2;

/** 像素格中心的角坐标（弧度，0 为正右方，顺时针为正方向） */
const cellAngle = (x: number, y: number): number => {
  const cx = x + 0.5 - DITHER_GRID / 2;
  const cy = y + 0.5 - DITHER_GRID / 2;
  return (Math.atan2(cy, cx) + TAU) % TAU;
};

/** 像素格中心到网格中心的距离 */
const cellRadius = (x: number, y: number): number => {
  const cx = x + 0.5 - DITHER_GRID / 2;
  const cy = y + 0.5 - DITHER_GRID / 2;
  return Math.hypot(cx, cy);
};

/** 格中心相对头部弧的滞后角（0–360 度）：头部弧前方回卷到尾部死区 */
const lagDeg = (angle: number, headAngle: number): number => {
  const lag = (((headAngle - angle) % TAU) + TAU) % TAU;
  return (lag / TAU) * 360;
};

/** 滞后角对应的强度：头部实心 1，尾部按幂曲线衰减到 0 */
const intensityOf = (lag: number): number => {
  if (lag <= HEAD_SOLID_DEG) return 1;
  if (lag >= HEAD_SOLID_DEG + TAIL_FADE_DEG) return 0;
  return Math.pow(1 - (lag - HEAD_SOLID_DEG) / TAIL_FADE_DEG, TAIL_FADE_POWER);
};

/** 圆环带的中线与半宽（格） */
const RING_MID = (RING_INNER + RING_OUTER) / 2;
const RING_HALF = (RING_OUTER - RING_INNER) / 2;

/**
 * 径向亮度：带中线最亮、内外缘各降到 0.55。
 * 没有这一层，圆环是一条等亮度的像素带，轮廓发闷；
 * 有了它，环面像被圆心的一盏灯照亮，外缘自然变薄。
 */
const radialOf = (radius: number): number =>
  0.55 + 0.45 * Math.max(0, 1 - Math.abs(radius - RING_MID) / RING_HALF);

/** 该格是否点亮：角度强度 × 径向亮度超过 Bayer 阈值（阈值归一化到 0–1 开区间） */
const isLit = (x: number, y: number, headAngle: number): boolean => {
  const radius = cellRadius(x, y);
  if (radius < RING_INNER || radius > RING_OUTER) return false;
  const intensity = intensityOf(lagDeg(cellAngle(x, y), headAngle)) * radialOf(radius);
  if (intensity <= 0.05) return false;
  const threshold = ((BAYER_4X4[y % 4]?.[x % 4] ?? 0) + 0.5) / 16;
  return intensity > threshold;
};

/**
 * 生成一帧的像素矩形：逐行扫描点亮格，同行相邻格横向合并，
 * 减少 SVG 节点数。
 */
const buildFrame = (headAngle: number): DitherRect[] => {
  const rects: DitherRect[] = [];
  for (let y = 0; y < DITHER_GRID; y++) {
    let x = 0;
    while (x < DITHER_GRID) {
      if (!isLit(x, y, headAngle)) {
        x += 1;
        continue;
      }
      let w = 1;
      while (x + w < DITHER_GRID && isLit(x + w, y, headAngle)) w += 1;
      rects.push({ x, y, w });
      x += w;
    }
  }
  return rects;
};

/**
 * 预渲染全部帧序列。第 i 帧头部弧推进 i/16 圈；
 * 模块加载时计算一次，所有实例共享。
 */
export const buildDitherFrames = (): DitherRect[][] => {
  const frames: DitherRect[][] = [];
  for (let i = 0; i < DITHER_FRAME_COUNT; i++) {
    frames.push(buildFrame((i / DITHER_FRAME_COUNT) * TAU));
  }
  return frames;
};
