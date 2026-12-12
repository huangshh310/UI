"use client";

/**
 * StreamText：流式 AI 文本的平滑逐词揭示组件。
 *
 * 网络 delta 以约 100ms 的块状到达，直接渲染会显得顿挫；
 * 本组件用 rAF 定速引擎（见 stream-reveal.ts 纯函数）匀速揭示，
 * 切点对齐词边界与代理对，新揭示的每个词带一次轻盈的淡入上浮。
 * 非流式、减少动态效果或非追加更新时直出原文，绝不重播历史文本。
 *
 * 逐词淡入用 WAAPI 在词元素挂载瞬间触发一次，依赖 React key 的元素复用
 * 保证已定格的词不会重新动画；reduced-motion 与不支持 WAAPI 的环境自动跳过。
 */
import { cn } from "@matt-ui/utils";
import { useMemo, useState } from "react";
import { splitStreamTokens } from "./stream-reveal.js";
import { useStreamText } from "./use-stream-text.js";
import type { StreamTextProps } from "./stream-text.types.js";
import {
  STREAM_CURSOR_CLASS,
  STREAM_WORD_CLASS,
  streamTextVariants,
} from "./stream-text.variants.js";

/** 逐词淡入的时长与位移：短促、轻盈、不抢占阅读注意力 */
const WORD_FADE_MS = 260;
const WORD_FADE_OFFSET = "0.12em";

const canAnimate = (el: Element): el is HTMLElement =>
  typeof (el as HTMLElement).animate === "function" &&
  typeof window !== "undefined" &&
  !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** 在词元素挂载瞬间播放一次淡入上浮；reduced-motion 下静默跳过 */
const fadeInWord = (el: HTMLElement | null) => {
  if (!el || !canAnimate(el)) return;
  el.animate(
    [
      { opacity: 0, transform: `translateY(${WORD_FADE_OFFSET})` },
      { opacity: 1, transform: "translateY(0)" },
    ],
    { duration: WORD_FADE_MS, easing: "cubic-bezier(0.33, 0.53, 0.67, 1)", fill: "backwards" },
  );
};

export const StreamText = ({
  text,
  streaming = true,
  fade = true,
  showCursor = false,
  className,
  ...props
}: StreamTextProps) => {
  const { text: revealed, burst } = useStreamText(text, streaming);
  const tokens = useMemo(() => splitStreamTokens(revealed), [revealed]);
  // 挂载时刻已有的词数：只有流式期间新增的词才播淡入，首帧已有内容静默呈现。
  // 用惰性 useState 初始化承载「只在首渲染求值」的语义，而非渲染期写 ref
  const [initialCount] = useState(() => tokens.length);
  // 突发降档：粘贴整段代码式的大块冲刷把积压推过阈值时，逐词淡入整体关闭——
  // 几百个词同时动画只剩噪音，此时引擎已在全速排干，文字本身就够「流动」
  const animateWords = fade && streaming && !burst;

  return (
    <span
      data-slot="stream-text"
      data-streaming={streaming ? "true" : "false"}
      data-burst={burst ? "true" : undefined}
      className={cn(streamTextVariants(), className)}
      {...props}
    >
      {tokens.map((token, index) =>
        token.type === "space" ? (
          token.text
        ) : (
          <span
            // 词索引作 key：流式是严格的尾部追加，索引稳定，已定格的词元素被复用不重播动画
            key={index}
            data-stream-word=""
            className={STREAM_WORD_CLASS}
            ref={animateWords && index >= initialCount ? fadeInWord : undefined}
          >
            {token.text}
          </span>
        ),
      )}
      {showCursor && streaming ? (
        <span aria-hidden="true" data-slot="stream-text-cursor" className={STREAM_CURSOR_CLASS} />
      ) : null}
    </span>
  );
};
