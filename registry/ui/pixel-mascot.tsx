// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * PixelMascot：16×16 像素画吉祥物，四种原创角色（团子/猫咪/幽灵/机器人）。
 *
 * 设计灵感来自 monocode（MIT License）的情感化 mascot 体系（眨眼相位错开、
 * 步进式动画的「硬切换」美学、挤出边与受光边的立体技法），按 matt-ui 约定重写：
 * - 像素画为原创设计：2 色身体 + 墨色五官，大眼睛带高光，极简轮廓；
 * - 角色共享 16×16 网格与五官区，character 只切换轮廓与调色板；
 * - 身体带右下挤出边与顶部/左侧受光边，小尺寸下仍像一枚立体的像素玩具；
 * - 动画全部使用 step-end 硬切换，像素运动不平滑插值；
 * - 眨眼相位按实例 hash 错开，并排吉祥物不会同步眨眼；
 * - 纯 CSS 关键帧驱动，无 JS 定时器；prefers-reduced-motion 降级为静止单帧。
 */

import { cn } from "@/lib/utils";
import { type CSSProperties, type ComponentProps, useId } from "react";

/** 像素网格边长：SVG viewBox 永远是 16×16 */
export const PIXEL_MASCOT_GRID = 16;

/** 眼睛、嘴线的墨色：近黑深棕，在四种身体色上都保持最大反差 */
export const PIXEL_MASCOT_INK = "#2b2013";
/** 眼睛高光：纯白，与墨色构成五官的最高反差对 */
export const PIXEL_MASCOT_GLINT = "#ffffff";

/**
 * 顶光与左光：沿轮廓受光边铺的极窄高光条（0.08 / 0.06 格）。
 * 不透明度按暖白调低：身体本身就是中明度暖黄，纯白高光会过曝。
 */
export const PIXEL_MASCOT_TOP_LIGHT = "rgba(255,253,242,0.38)";
export const PIXEL_MASCOT_LEFT_LIGHT = "rgba(255,253,242,0.16)";

/** 各情绪的默认可访问名称，可经 labels 覆盖 */
export const DEFAULT_PIXEL_MASCOT_LABELS: PixelMascotLabels = {
  idle: "空闲的吉祥物",
  working: "工作中的吉祥物",
  happy: "开心的吉祥物",
  error: "出错的吉祥物",
};

/** 眨眼循环周期（毫秒）：周期内约 4% 的时间眼睛闭合 */
export const PIXEL_MASCOT_BLINK_MS = 5400;
/** 眨眼相位错开的步进数：实例 hash 取模后映射为负延迟 */
export const PIXEL_MASCOT_BLINK_PHASES = 5400;

/**
 * 组件注入的关键帧样式表。React 19 会按 precedence 去重提升到 head，
 * 多实例共存只保留一份。
 *
 * - bob：半像素浮动，idle 的呼吸感
 * - hop：整像素跳步，working 的急促感
 * - eyes-open/eyes-closed：两帧硬切换的眨眼（闭合只占周期约 4%）
 * - mouth-rest/mouth-talk：咀嚼两帧交替，只有 working 渲染
 */
export const PIXEL_MASCOT_STYLE_TEXT = `
@keyframes mpm-bob{
  0%{transform:translateY(0)}
  50%{transform:translateY(-0.5px)}
}
@keyframes mpm-hop{
  0%{transform:translateY(0)}
  50%{transform:translateY(-1.5px)}
}
@keyframes mpm-eyes-open{
  0%{opacity:1}
  96%{opacity:0}
  98.5%{opacity:1}
}
@keyframes mpm-eyes-closed{
  0%{opacity:0}
  96%{opacity:1}
  98.5%{opacity:0}
}
@keyframes mpm-mouth-rest{
  0%{opacity:1}
  50%{opacity:0}
}
@keyframes mpm-mouth-talk{
  0%{opacity:0}
  50%{opacity:1}
}
.mpm-bob{animation:mpm-bob 3.6s step-end infinite}
.mpm-hop{animation:mpm-hop 1.1s step-end infinite}
.mpm-eyes-open{animation:mpm-eyes-open ${PIXEL_MASCOT_BLINK_MS / 1000}s step-end infinite}
.mpm-eyes-closed{opacity:0;animation:mpm-eyes-closed ${PIXEL_MASCOT_BLINK_MS / 1000}s step-end infinite}
.mpm-mouth-rest{animation:mpm-mouth-rest 620ms step-end infinite}
.mpm-mouth-talk{opacity:0;animation:mpm-mouth-talk 620ms step-end infinite}
@media (prefers-reduced-motion: reduce){
  .mpm-bob,.mpm-hop,.mpm-eyes-open,.mpm-eyes-closed,.mpm-mouth-rest,.mpm-mouth-talk{animation:none !important}
  .mpm-eyes-closed,.mpm-mouth-talk{opacity:0}
}
`.trim();
/** 吉祥物角色：团子 / 猫咪 / 幽灵 / 机器人，四种原创形态共享 16×16 网格与五官区 */
export type PixelMascotCharacter = "blob" | "cat" | "ghost" | "bot";

/** 吉祥物情绪：idle 缓慢浮动眨眼，working 跳步咀嚼，happy/error 定格表情 */
export type PixelMascotMood = "idle" | "working" | "happy" | "error";

/** 各情绪的默认可访问名称 */
export type PixelMascotLabels = Record<PixelMascotMood, string>;

export interface PixelMascotProps extends Omit<ComponentProps<"svg">, "children"> {
  /** 角色形态，默认 "blob"（圆滚团子）；角色只决定轮廓与配色，情绪动画四者共用 */
  character?: PixelMascotCharacter;
  /** 当前情绪，默认 "idle" */
  mood?: PixelMascotMood;
  /** 渲染边长（像素），默认 28；内部始终是 16×16 像素网格 */
  size?: number;
  /** 当前实例的可访问名称（吉祥物「名字」），同时作为眨眼相位种子；省略时取 labels[mood] */
  label?: string;
  /** 覆盖各情绪的默认可访问名称 */
  labels?: Partial<PixelMascotLabels>;
}
/** 网格上的一个像素矩形（宽高以像素格为单位） */
interface PixelRect {
  x: number;
  y: number;
  w: number;
  h: number;
  fill: string;
}

/** 一个角色的调色板：身体主色与暗带负责形体，挤出边是同色相压暗一档的侧面 */
interface PixelMascotPalette {
  body: string;
  shade: string;
  blush: string;
  edgeBody: string;
  edgeShade: string;
}

/** 完整身体图层：挤出边（最底）→ 身体 → 受光边（最上，仍位于五官之下） */
interface PixelMascotFigure {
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

const pixelMascotFigure = (character: PixelMascotCharacter): PixelMascotFigure => {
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
/** 一个角色的完整规格：行扫描 + 五色（墨色与高光四角色共用） */
interface PixelMascotCharacterSpec {
  rows: readonly string[];
  palette: PixelMascotPalette;
}

/** 团子：圆滚的奶油黄小团，两只脚尖，默认角色 */
const BLOB_ROWS = [
  "................",
  "................",
  ".....######.....",
  "....########....",
  "..############..",
  ".##############.",
  ".##############.",
  ".##############.",
  ".##############.",
  "..############..",
  "..############..",
  "...ssssssssss...",
  "....ssssssss....",
  "....ss....ss....",
  "................",
  "................",
] as const;

/** 猫咪：三角立耳从圆顶上方长出，身体与团子同宽 */
const CAT_ROWS = [
  "................",
  "................",
  "....##....##....",
  "...####..####...",
  "..############..",
  ".##############.",
  ".##############.",
  ".##############.",
  ".##############.",
  ".##############.",
  "..############..",
  "..############..",
  "...ssssssssss...",
  "....ss....ss....",
  "................",
  "................",
] as const;

/** 幽灵：圆顶披身、没有脚，下摆是锯齿状碎边（暗带色） */
const GHOST_ROWS = [
  "................",
  "................",
  ".....######.....",
  "....########....",
  "..############..",
  ".##############.",
  ".##############.",
  ".##############.",
  ".##############.",
  ".##############.",
  ".##############.",
  "..############..",
  "..ssssssssssss..",
  "..#..##..##..#..",
  "................",
  "................",
] as const;

/** 机器人：天线 + 方肩机身 + 两只方块脚，天线与底座用暗带色读作金属件 */
const BOT_ROWS = [
  "................",
  ".......ss.......",
  ".......ss.......",
  "....########....",
  "..############..",
  ".##############.",
  ".##############.",
  ".##############.",
  ".##############.",
  ".##############.",
  ".##############.",
  "..############..",
  "..ssssssssssss..",
  "..sss......sss..",
  "................",
  "................",
] as const;

/**
 * 四个角色的调色板。角色色属于插画资产，不随主题 token 切换；
 * 每种身体色都保持中明度，近黑墨色五官在小尺寸下仍有足够对比。
 * 挤出边是主色的同色相压暗档，暗带的挤出边再深一档，避免两层糊在一起。
 */
const PIXEL_MASCOT_CHARACTERS: Record<PixelMascotCharacter, PixelMascotCharacterSpec> = {
  blob: {
    rows: BLOB_ROWS,
    palette: {
      body: "#f6c453",
      shade: "#d18f22",
      blush: "#e8845c",
      edgeBody: "#ce920b",
      edgeShade: "#714d12",
    },
  },
  cat: {
    rows: CAT_ROWS,
    palette: {
      body: "#f2a077",
      shade: "#d97a4e",
      blush: "#d9606a",
      edgeBody: "#c96f3f",
      edgeShade: "#7a4224",
    },
  },
  ghost: {
    rows: GHOST_ROWS,
    palette: {
      body: "#b3a5ec",
      shade: "#8e7fd1",
      blush: "#e8845c",
      edgeBody: "#8f7cc9",
      edgeShade: "#5a4a91",
    },
  },
  bot: {
    rows: BOT_ROWS,
    palette: {
      body: "#93d8b9",
      shade: "#66b492",
      blush: "#e8845c",
      edgeBody: "#5fa885",
      edgeShade: "#356e54",
    },
  },
};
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
interface PixelMascotFace {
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

const pixelMascotFace = (character: PixelMascotCharacter): PixelMascotFace => {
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
/** 眨眼相位：实例 id hash 取模映射为负延迟，并排吉祥物错开眨眼节拍 */
const blinkDelayOf = (seed: string): string => {
  let hash = 0;
  for (const char of seed) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  return `-${(hash % PIXEL_MASCOT_BLINK_PHASES) / 1000}s`;
};

/** 渲染一组像素矩形 */
const RectList = ({ rects }: { rects: readonly PixelRect[] }) => (
  <>
    {rects.map((rect, index) => (
      <rect key={index} x={rect.x} y={rect.y} width={rect.w} height={rect.h} fill={rect.fill} />
    ))}
  </>
);

/** 可眨眼情绪的眼睛：睁开帧带高光，闭合帧是下缘眼睑线，两帧硬切换 */
const BlinkingEyes = ({ delay, face }: { delay: CSSProperties; face: PixelMascotFace }) => (
  <>
    <g data-slot="pixel-mascot-eyes-open" className="mpm-eyes-open" style={delay}>
      <RectList rects={face.eyes} />
      <RectList rects={face.glints} />
    </g>
    <g data-slot="pixel-mascot-eyes-closed" className="mpm-eyes-closed" style={delay}>
      <RectList rects={face.closed} />
    </g>
  </>
);

/** 眼睛按情绪选择：idle/working 可眨眼，happy/error 是定格表情不眨眼 */
const MascotEyes = ({
  mood,
  delay,
  face,
}: {
  mood: PixelMascotMood;
  delay: CSSProperties;
  face: PixelMascotFace;
}) => {
  if (mood === "happy") {
    return (
      <g data-slot="pixel-mascot-eyes-happy">
        <RectList rects={face.happy} />
      </g>
    );
  }
  if (mood === "error") {
    return (
      <g data-slot="pixel-mascot-eyes-error">
        <RectList rects={face.error} />
      </g>
    );
  }
  return <BlinkingEyes delay={delay} face={face} />;
};

/** 嘴型按情绪选择：working 静息与张嘴两帧交替咀嚼，其余定格 */
const MascotMouth = ({ mood, face }: { mood: PixelMascotMood; face: PixelMascotFace }) => {
  if (mood === "working") {
    return (
      <>
        <g data-slot="pixel-mascot-mouth-rest" className="mpm-mouth-rest">
          <RectList rects={face.mouths.rest} />
        </g>
        <g data-slot="pixel-mascot-mouth-talk" className="mpm-mouth-talk">
          <RectList rects={face.mouths.talk} />
        </g>
      </>
    );
  }
  const shape = mood === "happy" ? "happy" : mood === "error" ? "error" : "rest";
  return (
    <g data-slot={`pixel-mascot-mouth-${shape}`}>
      <RectList rects={face.mouths[shape]} />
    </g>
  );
};

/** 位移帧内的完整画面：身体三层 → 红晕 → 五官，happy/error 定格不浮动 */
const MascotArtwork = ({
  mood,
  figure,
  face,
  motionClass,
  delay,
}: {
  mood: PixelMascotMood;
  figure: PixelMascotFigure;
  face: PixelMascotFace;
  motionClass: string;
  delay: CSSProperties;
}) => {
  const still = mood === "happy" || mood === "error";
  return (
    <g data-slot="pixel-mascot-motion" className={still ? undefined : motionClass}>
      {/* 图层顺序：挤出边 → 身体 → 受光边 → 五官；亚像素斜边需要抗锯齿，不再强制 crispEdges */}
      <RectList rects={figure.extrude} />
      <RectList rects={figure.body} />
      <RectList rects={figure.lights} />
      {/* 红晕在 error 态收起：出错是严肃时刻，不卖萌 */}
      {mood !== "error" && (
        <g data-slot="pixel-mascot-blushes">
          <RectList rects={face.blushes} />
        </g>
      )}
      <MascotEyes mood={mood} delay={delay} face={face} />
      <MascotMouth mood={mood} face={face} />
    </g>
  );
};

export const PixelMascot = ({
  character = "blob",
  mood = "idle",
  size = 28,
  label,
  labels,
  className,
  ...props
}: PixelMascotProps) => {
  const instanceId = useId();
  // 相位种子优先取 label（吉祥物「名字」）：同一角色重挂载/列表重排后眨眼节拍
  // 保持确定性，不同名字的并排团子依然错开；无 label 时退回实例 id 保底错开。
  const blinkDelay = { animationDelay: blinkDelayOf(label ?? instanceId) } as CSSProperties;
  const motionClass = mood === "working" ? "mpm-hop" : "mpm-bob";
  const figure = pixelMascotFigure(character);
  const face = pixelMascotFace(character);

  return (
    <>
      {/* 关键帧样式表：React 按 precedence 去重提升，多实例只保留一份 */}
      <style precedence="matt-ui-pixel-mascot" data-mpm="">
        {PIXEL_MASCOT_STYLE_TEXT}
      </style>
      <svg
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- svg 不是文档级 img 元素，role=img 才能把整幅像素画当作一个吉祥物图标报出
        role="img"
        aria-label={label ?? labels?.[mood] ?? DEFAULT_PIXEL_MASCOT_LABELS[mood]}
        width={size}
        height={size}
        viewBox={`0 0 ${PIXEL_MASCOT_GRID} ${PIXEL_MASCOT_GRID}`}
        data-slot="pixel-mascot"
        data-character={character}
        data-mood={mood}
        className={cn("shrink-0 select-none", className)}
        {...props}
      >
        {/* 位移帧：happy/error 定格表情不浮动，避免「开心的团子在蹦迪」的违和感 */}
        <MascotArtwork
          mood={mood}
          figure={figure}
          face={face}
          motionClass={motionClass}
          delay={blinkDelay}
        />
      </svg>
    </>
  );
};
