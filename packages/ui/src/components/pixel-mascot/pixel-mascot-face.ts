/**
 * PixelMascot 的五官图层：各情绪的眼睛与嘴型坐标，按角色调色板着色。
 *
 * 四个角色共享同一五官区（眼 y5-7、嘴 y9-11），表情切换不依赖角色轮廓；
 * 墨色与高光四角色共用，红晕取各自调色板。
 */
import type { PixelMascotCharacter } from "./pixel-mascot.types.js";
import type { PixelRect } from "./pixel-mascot-art.js";
import { PIXEL_MASCOT_CHARACTERS } from "./pixel-mascot-characters.js";
import { PIXEL_MASCOT_GLINT, PIXEL_MASCOT_INK } from "./pixel-mascot.variants.js";

/** 把像素坐标点列表展开为矩形（眼睛块为 2×3，嘴与高光为单格） */
const featureRects = (
  points: ReadonlyArray<readonly [number, number]>,
  w: number,
  h: number,
  fill: string,
): PixelRect[] => points.map(([x, y]) => ({ x, y, w, h, fill }));

/** 睁开的眼睛：2×3 墨块，坐标为左眼/右眼的左上角 */
const EYES_OPEN: ReadonlyArray<readonly [number, number]> = [
  [4, 5],
  [10, 5],
];

/**
 * 眼睛高光的像素点：落在墨块右上角的单一像素。
 * 高光位置与墨块左上角解耦——小尺寸下高光若压住墨块边缘角，
 * 渲染出来的不是「灵动的眼神」而是「墨块缺了一角」。
 */
const EYE_GLINTS: ReadonlyArray<readonly [number, number]> = [
  [5, 5],
  [11, 5],
];

/** 脸颊红晕：两眼外侧下方各一格，弱化到几乎融入肤色，只添一点温度 */
const BLUSHES: ReadonlyArray<readonly [number, number]> = [
  [2, 8],
  [13, 8],
];

/** 闭眼的眼睑线：下缘一排墨色（睁眼墨块的底行） */
const EYES_CLOSED: ReadonlyArray<readonly [number, number]> = [
  [4, 7],
  [10, 7],
];

/** 开心眼的「^^」弧线：三像素倒 V，眼睑向上弯起 */
const EYES_HAPPY: ReadonlyArray<readonly [number, number]> = [
  [3, 6],
  [4, 5],
  [5, 6],
  [10, 6],
  [11, 5],
  [12, 6],
];

/** 出错眼的「×」：3×3 对角交叉，左右各五像素 */
const EYES_ERROR: ReadonlyArray<readonly [number, number]> = [
  [3, 5],
  [4, 6],
  [5, 5],
  [3, 7],
  [5, 7],
  [10, 5],
  [11, 6],
  [12, 5],
  [10, 7],
  [12, 7],
];

/** 各情绪嘴型的像素坐标（单格）。全部以中线对称：像素画的亲和力首先来自对称 */
const MOUTHS = {
  /** 微笑：两端上挑的宽弧线 */
  rest: [
    [5, 9],
    [6, 10],
    [7, 10],
    [8, 10],
    [9, 10],
    [10, 9],
  ],
  /** 咀嚼中的张嘴：2×2 方块 */
  talk: [
    [7, 9],
    [8, 9],
    [7, 10],
    [8, 10],
  ],
  /** 大笑：张口笑的 V 形，嘴角高于唇齿、底部收窄 */
  happy: [
    [5, 9],
    [10, 9],
    [6, 10],
    [9, 10],
    [7, 11],
    [8, 11],
  ],
  /** 难过：嘴角下垂的反弧线（微笑的镜像） */
  error: [
    [5, 10],
    [6, 9],
    [7, 9],
    [8, 9],
    [9, 9],
    [10, 10],
  ],
} as const;

/** 一个角色的全套五官矩形；情绪帧在模块内构建一次，多实例共享 */
export interface PixelMascotFace {
  eyes: PixelRect[];
  /** 眼高光内缩成 0.55 格的小点：贴满一格会读成墨块缺角而不是反光 */
  glints: PixelRect[];
  blushes: PixelRect[];
  closed: PixelRect[];
  happy: PixelRect[];
  error: PixelRect[];
  mouths: Record<"rest" | "talk" | "happy" | "error", PixelRect[]>;
}

const FACE_CACHE = new Map<PixelMascotCharacter, PixelMascotFace>();

export const pixelMascotFace = (character: PixelMascotCharacter): PixelMascotFace => {
  const cached = FACE_CACHE.get(character);
  if (cached !== undefined) return cached;
  const { blush } = PIXEL_MASCOT_CHARACTERS[character].palette;
  const face: PixelMascotFace = {
    eyes: featureRects(EYES_OPEN, 2, 3, PIXEL_MASCOT_INK),
    glints: EYE_GLINTS.map(([x, y]) => ({
      x: x + 0.18,
      y: y + 0.18,
      w: 0.55,
      h: 0.55,
      fill: PIXEL_MASCOT_GLINT,
    })),
    blushes: featureRects(BLUSHES, 1, 1, blush),
    closed: featureRects(EYES_CLOSED, 2, 1, PIXEL_MASCOT_INK),
    happy: featureRects(EYES_HAPPY, 1, 1, PIXEL_MASCOT_INK),
    error: featureRects(EYES_ERROR, 1, 1, PIXEL_MASCOT_INK),
    mouths: {
      rest: featureRects(MOUTHS.rest, 1, 1, PIXEL_MASCOT_INK),
      talk: featureRects(MOUTHS.talk, 1, 1, PIXEL_MASCOT_INK),
      happy: featureRects(MOUTHS.happy, 1, 1, PIXEL_MASCOT_INK),
      error: featureRects(MOUTHS.error, 1, 1, PIXEL_MASCOT_INK),
    },
  };
  FACE_CACHE.set(character, face);
  return face;
};
