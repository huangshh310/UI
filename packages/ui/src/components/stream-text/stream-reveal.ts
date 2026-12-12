/**
 * 流式揭示引擎的纯函数核心：节奏步进、文本边界对齐与词法切分。
 *
 * 设计综合自三个 MIT 授权的开源实现，按本库约定重写：
 * - synara useSmoothStreamedText：backlog 驱动的自适应速度 + 低通平滑 + 提交量化（MIT License）
 * - t3code alignStreamCut：UTF-16 代理对、英文单词与 markdown 定界符的切点对齐（MIT License）
 * - monocode wordFade：按词为单位的揭示边界（MIT License）
 *
 * 对齐的统一哲学是「向前补齐」：切点落在某个不可分单元的中间时，
 * 向前补到单元结束（词尾、代理对末尾、定界符串末尾），而不是退回去——
 * 退回会产生可见的停顿与后来的突跳，向前只是提早一两个字符，且保证揭示前缀单调增长。
 *
 * 全部行为决策都集中在这几个纯函数里，hook 与组件只做接线，因此节奏与对齐可被确定性单测。
 */

/** 在这么长的窗口内排干当前积压，使揭示始终贴住流入又保留一点缓冲 */
const DRAIN_WINDOW_SECONDS = 0.16;
/** 单次超大冲刷（如整段粘贴代码）的揭示速度上限，快但有界而非瞬间全出 */
export const STREAM_MAX_CHARS_PER_SECOND = 2000;
/** 平滑速度追赶目标速度的低通系数（60fps 单帧基准）：约等于 110ms 时间常数 */
const VELOCITY_LERP_PER_FRAME = 0.15;
/** 单帧最大时长：后台标签页回来时不至于一帧倒空全部积压 */
const MAX_FRAME_SECONDS = 0.05;
/** React 提交的最小间隔：揭示浮点数每帧前进，但只有到点了才把新前缀推给 React */
export const STREAM_MIN_EMIT_INTERVAL_MS = 40;

/** 每次揭示帧的可变状态，由 hook 以 ref 持有，步进器原地修改以实现逐帧零分配 */
export interface StreamRevealState {
  /** 已揭示字符数（跨帧累积的浮点数） */
  shown: number;
  /** 平滑后的揭示速度（字符/秒） */
  velocity: number;
  /** 上一帧时间戳（ms）；0 表示新一波揭示尚未开始 */
  lastFrameAt: number;
  /** 上次提交时间戳（ms）；0 强制下一次提交立即发生 */
  lastEmitAt: number;
}

export const createStreamRevealState = (shown: number): StreamRevealState => ({
  shown,
  velocity: 0,
  lastFrameAt: 0,
  lastEmitAt: 0,
});

export interface StreamRevealStep {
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
export const stepStreamReveal = (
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
export const alignStreamCut = (text: string, count: number): number => {
  if (count <= 0 || count >= text.length) return count;
  return (
    alignSurrogatePair(text, count) ??
    alignDelimiterRun(text, count) ??
    alignAsciiWordEnd(text, count) ??
    count
  );
};

export interface StreamToken {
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
export const splitStreamTokens = (text: string): StreamToken[] => {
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
