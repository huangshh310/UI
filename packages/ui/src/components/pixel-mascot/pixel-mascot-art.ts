/**
 * PixelMascot 的身体图层构建：把角色行扫描展开成挤出边/身体/受光边三层矩形。
 *
 * 立体感技法参考 monocode（MIT License）的 pixel mascot：轮廓向右下偏移
 * 不到 1/8 格叠一层同色相暗部做「厚度」，再沿顶部与左侧受光边铺极窄高光条。
 * 角色形状、配色与五官均为本项目原创，见 pixel-mascot-characters.ts。
 */
import type { PixelMascotCharacter } from "./pixel-mascot.types.js";
import { PIXEL_MASCOT_CHARACTERS } from "./pixel-mascot-characters.js";
import { PIXEL_MASCOT_LEFT_LIGHT, PIXEL_MASCOT_TOP_LIGHT } from "./pixel-mascot.variants.js";

/** 网格上的一个像素矩形（宽高以像素格为单位） */
export interface PixelRect {
  x: number;
  y: number;
  w: number;
  h: number;
  fill: string;
}

/** 一个角色的调色板：身体主色与暗带负责形体，挤出边是同色相压暗一档的侧面 */
export interface PixelMascotPalette {
  body: string;
  shade: string;
  blush: string;
  edgeBody: string;
  edgeShade: string;
}

/** 完整身体图层：挤出边（最底）→ 身体 → 受光边（最上，仍位于五官之下） */
export interface PixelMascotFigure {
  extrude: PixelRect[];
  body: PixelRect[];
  lights: PixelRect[];
}

/** 挤出边偏移（格）：右下各不到 1/8 格，只在轮廓下缘露出侧面 */
const EXTRUDE_X = 0.14;
const EXTRUDE_Y = 0.092;

/** 该格是否有身体（主色与暗带都算） */
const solidAt = (rows: readonly string[], x: number, y: number): boolean => {
  const cell = rows[y]?.[x];
  return cell === "#" || cell === "s";
};

/**
 * 把行扫描描述展开成像素矩形列表。
 * 同行相邻的同色像素合并成一个矩形，减少 SVG 节点数。
 */
const bodyRects = (rows: readonly string[], palette: PixelMascotPalette): PixelRect[] => {
  const fills: Record<string, string | undefined> = {
    "#": palette.body,
    s: palette.shade,
  };
  const rects: PixelRect[] = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const fill = fills[row[x] ?? "."];
      if (fill === undefined) {
        x += 1;
        continue;
      }
      let w = 1;
      while (fills[row[x + w] ?? "."] === fill) w += 1;
      rects.push({ x, y, w, h: 1, fill });
      x += w;
    }
  });
  return rects;
};

/** 挤出边：身体轮廓整体向右下偏移的暗色拷贝，先于身体绘制形成厚度 */
const extrudeRects = (body: PixelRect[], palette: PixelMascotPalette): PixelRect[] => {
  const edges: Record<string, string | undefined> = {
    [palette.body]: palette.edgeBody,
    [palette.shade]: palette.edgeShade,
  };
  return body.map((rect) => ({
    x: rect.x + EXTRUDE_X,
    y: rect.y + EXTRUDE_Y,
    w: rect.w,
    h: rect.h,
    fill: edges[rect.fill] ?? palette.edgeBody,
  }));
};

/**
 * 受光边：顶光只铺在「上方为空」的连续格段上，左光只铺在「左侧为空」的格上。
 * 顶光按行合并成细带（高 0.08 格），左光逐格一条（宽 0.06 格）。
 */
const lightRects = (rows: readonly string[]): PixelRect[] => {
  const lights: PixelRect[] = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      if (!solidAt(rows, x, y) || solidAt(rows, x, y - 1)) {
        x += 1;
        continue;
      }
      let w = 1;
      while (solidAt(rows, x + w, y) && !solidAt(rows, x + w, y - 1)) w += 1;
      lights.push({ x, y, w, h: 0.08, fill: PIXEL_MASCOT_TOP_LIGHT });
      x += w;
    }
  });
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x += 1) {
      if (solidAt(rows, x, y) && !solidAt(rows, x - 1, y)) {
        lights.push({ x, y, w: 0.06, h: 1, fill: PIXEL_MASCOT_LEFT_LIGHT });
      }
    }
  });
  return lights;
};

/** 角色图层缓存：同一角色的矩形列表只构建一次，多实例共享 */
const FIGURE_CACHE = new Map<PixelMascotCharacter, PixelMascotFigure>();

export const pixelMascotFigure = (character: PixelMascotCharacter): PixelMascotFigure => {
  const cached = FIGURE_CACHE.get(character);
  if (cached !== undefined) return cached;
  const { rows, palette } = PIXEL_MASCOT_CHARACTERS[character];
  const body = bodyRects(rows, palette);
  const figure: PixelMascotFigure = {
    extrude: extrudeRects(body, palette),
    body,
    lights: lightRects(rows),
  };
  FIGURE_CACHE.set(character, figure);
  return figure;
};
