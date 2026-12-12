// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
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

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { type ComponentProps, useEffect, useMemo, useRef, useState } from "react";

/** 容器：inline 以便嵌入任意文本流；词边界允许自然换行 */
export const streamTextVariants = cva("inline font-sans text-foreground", {
  variants: {},
  defaultVariants: {},
});

/** 词单元保持不拆分（空格在词外自然换行），竖向对齐继承文本流 */
export const STREAM_WORD_CLASS = "inline whitespace-pre-wrap";

/** 流式末尾的脉冲光标：细竖条呼吸明暗，提示输出仍在继续 */
export const STREAM_CURSOR_CLASS =
  "ml-0.5 inline-block h-[1em] w-[2px] translate-y-[0.15em] animate-pulse rounded-full bg-current align-baseline motion-reduce:animate-none";
export interface StreamTextProps extends ComponentProps<"span"> {
  /** 当前已到达的完整文本；流式期间持续追加 */
  text: string;
  /**
   * 是否仍在流式输出，默认 true。
   * 结束的一瞬间立即吸附到全文（不拖尾打字机）；
   * 非流式与减少动态效果时永远直出原文。
   */
  streaming?: boolean;
  /**
   * 逐词淡入开关，默认 true。
   * 新揭示的每个词带一次约 260ms 的淡入上浮；关闭后按纯文本节奏揭示。
   */
  fade?: boolean;
  /** 流式期间是否在末尾渲染脉冲光标，默认 false */
  showCursor?: boolean;
}
/** 在这么长的窗口内排干当前积压，使揭示始终贴住流入又保留一点缓冲 */
const DRAIN_WINDOW_SECONDS = 0.16;
/** 单次超大冲刷（如整段粘贴代码）的揭示速度上限，快但有界而非瞬间全出 */
const STREAM_MAX_CHARS_PER_SECOND = 2000;
/** 平滑速度追赶目标速度的低通系数（60fps 单帧基准）：约等于 110ms 时间常数 */
const VELOCITY_LERP_PER_FRAME = 0.15;
/** 单帧最大时长：后台标签页回来时不至于一帧倒空全部积压 */
const MAX_FRAME_SECONDS = 0.05;
/** React 提交的最小间隔：揭示浮点数每帧前进，但只有到点了才把新前缀推给 React */
const STREAM_MIN_EMIT_INTERVAL_MS = 40;

/** 每次揭示帧的可变状态，由 hook 以 ref 持有，步进器原地修改以实现逐帧零分配 */
interface StreamRevealState {
  /** 已揭示字符数（跨帧累积的浮点数） */
  shown: number;
  /** 平滑后的揭示速度（字符/秒） */
  velocity: number;
  /** 上一帧时间戳（ms）；0 表示新一波揭示尚未开始 */
  lastFrameAt: number;
  /** 上次提交时间戳（ms）；0 强制下一次提交立即发生 */
  lastEmitAt: number;
}

const createStreamRevealState = (shown: number): StreamRevealState => ({
  shown,
  velocity: 0,
  lastFrameAt: 0,
  lastEmitAt: 0,
});

interface StreamRevealStep {
  /** 本帧应提交的字符数（向下取整），不到提交时机则为 null */
  emitCount: number | null;
  /** 积压已排干，循环可以休眠直到下一波输入 */
  done: boolean;
}

/** 排干归零：循环进入休眠姿态，等待下一波输入唤醒 */
const resetIdle = (state: StreamRevealState) => {
  state.velocity = 0;
  state.lastFrameAt = 0;
};

/**
 * 按低通平滑推进揭示浮点位置；阻尼尾部的微小残余直接收敛，避免永远追不平的空转。
 * 低通系数按帧长归一：alpha = 1 - (1-k)^(dt×60)。指数衰减按帧数叠加是乘法而非加法，
 * 直接用固定系数会让 144Hz 屏的收敛速度比 60Hz 快约 2.4 倍，同一篇文章的
 * 揭示手感随用户显示器而漂移，违背「匀速揭示」的设计语义。
 * 一波揭示的首帧 dt 为 0（不产生位移），速度起播按一个标准帧播种，
 * 否则首帧 alpha 归零、揭示会无故慢半拍。
 */
const advanceReveal = (state: StreamRevealState, dt: number, targetLength: number) => {
  const backlog = targetLength - state.shown;
  const targetVelocity = Math.min(STREAM_MAX_CHARS_PER_SECOND, backlog / DRAIN_WINDOW_SECONDS);
  const alpha = 1 - (1 - VELOCITY_LERP_PER_FRAME) ** (Math.max(dt, 1 / 60) * 60);
  state.velocity += (targetVelocity - state.velocity) * alpha;
  state.shown = Math.min(targetLength, state.shown + state.velocity * dt);
  if (targetLength - state.shown < 0.001) {
    state.shown = targetLength;
  }
};

/**
 * 提交是量化的：仅当取整字符数前进，且距上次提交达到间隔、或刚追平目标
 * （绝不扣押一波的最后几个字符）、或本波还未提交过时，才产生一次提交。
 */
const shouldEmit = (
  state: StreamRevealState,
  nowMs: number,
  nextCount: number,
  emittedCount: number,
  targetLength: number,
): boolean => {
  if (nextCount === emittedCount) return false;
  if (nextCount >= targetLength || state.lastEmitAt === 0) return true;
  return nowMs - state.lastEmitAt >= STREAM_MIN_EMIT_INTERVAL_MS;
};

/**
 * 把揭示推进一帧。原地修改 state，返回本帧是否应提交更长的前缀以及循环能否休眠。
 */
const stepStreamReveal = (
  state: StreamRevealState,
  nowMs: number,
  targetLength: number,
  emittedCount: number,
): StreamRevealStep => {
  const previousFrameAt = state.lastFrameAt;
  const dt = previousFrameAt ? Math.min((nowMs - previousFrameAt) / 1000, MAX_FRAME_SECONDS) : 0;
  state.lastFrameAt = nowMs;

  if (state.shown > targetLength) state.shown = targetLength;

  if (targetLength - state.shown <= 0) {
    resetIdle(state);
    return { emitCount: null, done: true };
  }

  advanceReveal(state, dt, targetLength);

  const nextCount = Math.floor(state.shown);
  const emitDue = shouldEmit(state, nowMs, nextCount, emittedCount, targetLength);
  if (emitDue) {
    state.lastEmitAt = nowMs;
  }

  const done = targetLength - state.shown <= 0;
  if (done) resetIdle(state);
  return { emitCount: emitDue ? nextCount : null, done };
};

/** 判断码元是否为可切分的空白 */
const isSpace = (code: number): boolean =>
  code === 0x20 || code === 0x0a || code === 0x09 || code === 0x0d;

/** 判断码元是否为 ASCII 字母或数字（英文成词的基本单元） */
const isAsciiWordChar = (code: number): boolean =>
  (code >= 0x30 && code <= 0x39) ||
  (code >= 0x41 && code <= 0x5a) ||
  (code >= 0x61 && code <= 0x7a);

/** 英文单词对齐时向前寻找词尾的最大补齐窗口 */
const WORD_SNAP_WINDOW = 12;

/** markdown 中连续的同字符定界符串（**、__、~~ 等）不允许从中间劈开 */
const DELIMITER_CHARS = new Set([0x2a, 0x5f, 0x7e]);

/** 切点落在高低代理之间时，向前补过低代理（emoji 等 astral 字符整体出现） */
const alignSurrogatePair = (text: string, count: number): number | null => {
  const before = text.charCodeAt(count - 1);
  const after = text.charCodeAt(count);
  const splitsPair = before >= 0xd800 && before <= 0xdbff && after >= 0xdc00 && after <= 0xdfff;
  return splitsPair ? count + 1 : null;
};

/** 切点劈开 markdown 定界符串时，向前补过整串（绝不先露半个 ** 再变粗体） */
const alignDelimiterRun = (text: string, count: number): number | null => {
  const before = text.charCodeAt(count - 1);
  if (text.charCodeAt(count) !== before || !DELIMITER_CHARS.has(before)) return null;
  let pos = count;
  while (pos < text.length && text.charCodeAt(pos) === before) pos += 1;
  return pos;
};

/** 切点落在英文单词中间时，窗口内向前补齐到词尾；CJK 不参与成词对齐 */
const alignAsciiWordEnd = (text: string, count: number): number | null => {
  if (!isAsciiWordChar(text.charCodeAt(count - 1)) || !isAsciiWordChar(text.charCodeAt(count))) {
    return null;
  }
  for (let offset = 1; offset <= WORD_SNAP_WINDOW; offset += 1) {
    const pos = count + offset;
    if (pos >= text.length || !isAsciiWordChar(text.charCodeAt(pos))) return pos;
  }
  return null;
};

/**
 * 把字符切点对齐到安全的文本边界，返回不小于原切点的对齐位置。
 * 三条规则都遵循「向前补齐」：代理对整对出现、定界符串整串出现、
 * 英文单词补到词尾；CJK 字符按字自由切分。前缀因此严格单调增长。
 */
const alignStreamCut = (text: string, count: number): number => {
  if (count <= 0 || count >= text.length) return count;
  return (
    alignSurrogatePair(text, count) ??
    alignDelimiterRun(text, count) ??
    alignAsciiWordEnd(text, count) ??
    count
  );
};

interface StreamToken {
  /** token 原文（拼接全部 token 可还原输入） */
  text: string;
  /** word：参与逐词淡入的最小单元；space：原样保留的空白 */
  type: "word" | "space";
}

/** ASCII 标点：并入前导词成为自然阅读单元（"done," 一起淡入而不是逗号单独闪） */
const isAsciiPunctuation = (code: number): boolean =>
  (code >= 0x21 && code <= 0x2f) ||
  (code >= 0x3a && code <= 0x40) ||
  (code >= 0x5b && code <= 0x60) ||
  (code >= 0x7b && code <= 0x7e);

/**
 * 把文本切成逐词揭示的 token 序列：
 * - ASCII 字母数字连续成词，紧随其后的 ASCII 标点并入该词；
 * - CJK、符号（含 emoji 代理对整体）各自独立成 token；
 * - 空白合并为 space token 原样保留。
 * 拼接所有 token 的 text 严格等于输入字符串。
 */
const splitStreamTokens = (text: string): StreamToken[] => {
  const tokens: StreamToken[] = [];
  const push = (tokenText: string, type: StreamToken["type"]) => {
    if (tokenText.length === 0) return;
    const last = tokens[tokens.length - 1];
    if (last && last.type === type && type === "space") {
      last.text += tokenText;
    } else {
      tokens.push({ text: tokenText, type });
    }
  };

  let index = 0;
  let wordBuffer = "";
  const flushWord = () => {
    if (wordBuffer) {
      push(wordBuffer, "word");
      wordBuffer = "";
    }
  };

  while (index < text.length) {
    const code = text.charCodeAt(index);
    // 代理对（astral 字符）整体取两码元
    if (code >= 0xd800 && code <= 0xdbff && index + 1 < text.length) {
      flushWord();
      push(text.slice(index, index + 2), "word");
      index += 2;
      continue;
    }
    if (isSpace(code)) {
      flushWord();
      push(text.slice(index, index + 1), "space");
      index += 1;
      continue;
    }
    if (isAsciiWordChar(code) || (isAsciiPunctuation(code) && wordBuffer.length > 0)) {
      wordBuffer += text.slice(index, index + 1);
      index += 1;
      continue;
    }
    flushWord();
    push(text.slice(index, index + 1), "word");
    index += 1;
  }
  flushWord();
  return tokens;
};
const prefersReducedMotion = (): boolean =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

interface UseStreamTextResult {
  /** 当前应渲染的文本前缀（已对齐到安全边界） */
  text: string;
  /** 是否还有未揭示的内容（可用于光标闪烁或进行中样式） */
  revealing: boolean;
  /** 未揭示积压是否大到应降级表现（粘贴整段代码式的突发冲刷） */
  burst: boolean;
}

/**
 * 突发降档的积压阈值（字符）：一次 delta 把积压推过这条线时，
 * 揭示以最高速度排干（引擎侧由 STREAM_MAX_CHARS_PER_SECOND 封顶），
 * 表现层的逐词动画随之关闭——几百个词同时淡入只剩噪音。
 */
const STREAM_BURST_BACKLOG_CHARS = 240;

/** 揭示引擎跨帧持有的全部可变引用，hook 以一组 ref 承载 */
interface StreamLoopRefs {
  target: { current: string };
  state: { current: ReturnType<typeof createStreamRevealState> };
  emitted: { current: number };
  raf: { current: number | null };
  tick: { current: (now: number) => void };
}

const cancelFrame = (refs: StreamLoopRefs) => {
  if (refs.raf.current !== null && typeof cancelAnimationFrame === "function") {
    cancelAnimationFrame(refs.raf.current);
  }
  refs.raf.current = null;
};

const scheduleFrame = (refs: StreamLoopRefs) => {
  if (refs.raf.current !== null || typeof requestAnimationFrame !== "function") return;
  refs.raf.current = requestAnimationFrame((now) => {
    refs.raf.current = null;
    refs.tick.current(now);
  });
};

/** 单帧步进：推进引擎、按量化节奏提交对齐后的前缀；未排干则续帧，排干后休眠 */
const createTick = (refs: StreamLoopRefs, setRevealed: (text: string) => void) => (now: number) => {
  const target = refs.target.current;
  const step = stepStreamReveal(refs.state.current, now, target.length, refs.emitted.current);
  if (step.emitCount !== null) {
    refs.emitted.current = step.emitCount;
    // 追平后直接用全文（跳过对齐开销）；否则对齐到安全边界
    const count =
      step.emitCount >= target.length ? target.length : alignStreamCut(target, step.emitCount);
    setRevealed(target.slice(0, count));
  }
  if (!step.done) scheduleFrame(refs);
};

/** 文本更新同步：非流式/减少动态/非追加一律立即吸附；尾部追加则唤醒揭示循环 */
const syncTarget = (
  refs: StreamLoopRefs,
  text: string,
  animate: boolean,
  setRevealed: (text: string) => void,
) => {
  const previousTarget = refs.target.current;
  const isAppendOnly = text.length >= previousTarget.length && text.startsWith(previousTarget);
  refs.target.current = text;

  if (!animate || !isAppendOnly) {
    cancelFrame(refs);
    refs.state.current = createStreamRevealState(text.length);
    refs.emitted.current = text.length;
    setRevealed(text);
    return;
  }

  if (text.length > refs.state.current.shown) {
    scheduleFrame(refs);
  }
};

/**
 * 平滑揭示流式文本。
 * @param text 当前已到达的完整文本
 * @param streaming 是否仍在流式输出；结束的一瞬间立即吸附到全文，不拖尾
 */
const useStreamText = (text: string, streaming = true): UseStreamTextResult => {
  const [revealed, setRevealed] = useState(text);
  const animate = streaming && !prefersReducedMotion();

  // 最新全文镜像到 ref，rAF 循环读取时不必随每次 delta 重新订阅
  const refs: StreamLoopRefs = {
    target: useRef(text),
    state: useRef(createStreamRevealState(text.length)),
    emitted: useRef(text.length),
    raf: useRef<number | null>(null),
    tick: useRef<(now: number) => void>(() => undefined),
  };

  // 挂载时装配 tick（而非渲染期写入，保持 hook 对 React Compiler 友好）；
  // tick 全部通过 ref 读取，一次装配永久新鲜
  useEffect(() => {
    refs.tick.current = createTick(refs, setRevealed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    syncTarget(refs, text, animate, setRevealed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, animate]);

  useEffect(
    () => () => cancelFrame(refs),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  if (!animate) {
    return { text, revealing: false, burst: false };
  }
  return {
    text: revealed,
    revealing: revealed.length < text.length,
    burst: text.length - revealed.length > STREAM_BURST_BACKLOG_CHARS,
  };
};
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
