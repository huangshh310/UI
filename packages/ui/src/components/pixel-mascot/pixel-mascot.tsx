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
import { cn } from "@matt-ui/utils";
import { useId } from "react";
import type { CSSProperties } from "react";
import type { PixelMascotFigure, PixelRect } from "./pixel-mascot-art.js";
import { pixelMascotFigure } from "./pixel-mascot-art.js";
import type { PixelMascotFace } from "./pixel-mascot-face.js";
import { pixelMascotFace } from "./pixel-mascot-face.js";
import type { PixelMascotMood, PixelMascotProps } from "./pixel-mascot.types.js";
import {
  DEFAULT_PIXEL_MASCOT_LABELS,
  PIXEL_MASCOT_BLINK_PHASES,
  PIXEL_MASCOT_GRID,
  PIXEL_MASCOT_STYLE_TEXT,
} from "./pixel-mascot.variants.js";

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
