/**
 * 流式揭示引擎核心纯函数的行为规约：
 * 步进器的节奏自适应、对齐函数的文本边界安全，以及词法切分。
 * 这些纯函数是组件全部行为决策的载体，hook 与组件只是它们的薄接线。
 */
import { describe, expect, it } from "vitest";
import {
  alignStreamCut,
  createStreamRevealState,
  splitStreamTokens,
  stepStreamReveal,
  STREAM_MAX_CHARS_PER_SECOND,
} from "./stream-reveal.js";

describe("stepStreamReveal 节奏步进", () => {
  it("backlog 为空时报告完成且不再推进", () => {
    const state = createStreamRevealState(10);
    const step = stepStreamReveal(state, 1000, 10, 10);
    expect(step.done).toBe(true);
    expect(step.emitCount).toBeNull();
    expect(state.velocity).toBe(0);
  });

  it("速度随 backlog 自适应增大且有上限", () => {
    const small = createStreamRevealState(0);
    stepStreamReveal(small, 16, 20, 0);
    stepStreamReveal(small, 32, 20, 0);
    const smallVelocity = small.velocity;

    const large = createStreamRevealState(0);
    stepStreamReveal(large, 16, 200, 0);
    stepStreamReveal(large, 32, 200, 0);
    expect(large.velocity).toBeGreaterThan(smallVelocity);

    const huge = createStreamRevealState(0);
    stepStreamReveal(huge, 16, 100000, 0);
    stepStreamReveal(huge, 32, 100000, 0);
    expect(huge.velocity).toBeLessThanOrEqual(STREAM_MAX_CHARS_PER_SECOND);
  });

  it("速度低通平滑：单帧不会瞬间达到目标速度", () => {
    const state = createStreamRevealState(0);
    stepStreamReveal(state, 16, 400, 0);
    const target = 400 / 0.16;
    expect(state.velocity).toBeLessThan(target * 0.5);
    expect(state.velocity).toBeGreaterThan(0);
  });

  it("持续推进后收敛到目标长度并报告完成", () => {
    const state = createStreamRevealState(0);
    let emitted = 0;
    let done = false;
    for (let frame = 1; frame <= 600 && !done; frame += 1) {
      const step = stepStreamReveal(state, frame * 16, 120, emitted);
      if (step.emitCount !== null) emitted = step.emitCount;
      done = step.done;
    }
    expect(done).toBe(true);
    expect(emitted).toBe(120);
  });

  it("提交间隔量化：连续小步进不会每帧都提交", () => {
    const state = createStreamRevealState(0);
    let emits = 0;
    let emitted = 0;
    // 匀速小 backlog：速度低，字符增长慢，MIN_EMIT 间隔内不应重复提交
    for (let frame = 1; frame <= 30; frame += 1) {
      const step = stepStreamReveal(state, frame * 16, 6, emitted);
      if (step.emitCount !== null) {
        emits += 1;
        emitted = step.emitCount;
      }
    }
    expect(emits).toBeGreaterThan(0);
    expect(emits).toBeLessThan(15);
  });

  it("追平目标时无论间隔立即提交最后的字符", () => {
    const state = createStreamRevealState(115);
    state.velocity = 400;
    state.lastFrameAt = 1000;
    state.lastEmitAt = 999;
    const step = stepStreamReveal(state, 1016, 120, 119);
    expect(step.emitCount).toBe(120);
  });

  it("首帧 dt 为零不产生突进", () => {
    const state = createStreamRevealState(0);
    const step = stepStreamReveal(state, 5000, 500, 0);
    expect(state.shown).toBeLessThan(1);
    expect(step.done).toBe(false);
  });

  it("目标缩短（非追加更新）时 shown 立即截断不越界", () => {
    const state = createStreamRevealState(80);
    stepStreamReveal(state, 16, 40, 80);
    expect(state.shown).toBeLessThanOrEqual(40);
  });
});

describe("alignStreamCut 边界对齐", () => {
  it("英文单词中间向前补齐到词边界", () => {
    // “hello world” 切在 hel|lo → 补到索引 5 的词尾（切片含完整 hello）
    expect(alignStreamCut("hello world", 4)).toBe(5);
  });

  it("已在边界或空白处保持不变", () => {
    expect(alignStreamCut("hello world", 5)).toBe(5);
    expect(alignStreamCut("hello world", 11)).toBe(11);
  });

  it("超长单词超出补齐窗口时接受原切点", () => {
    const long = `${"a".repeat(30)} end`;
    expect(alignStreamCut(long, 15)).toBe(15);
  });

  it("中文按字任意切分不强行成词", () => {
    const text = "正在读取配置文件";
    expect(alignStreamCut(text, 3)).toBe(3);
  });

  it("markdown 定界符串被劈开时向前补过整串", () => {
    // “abc **def” 切在两个星号中间 → 补过整串（索引 6）
    expect(alignStreamCut("abc **def", 5)).toBe(6);
    // 切点正好在串尾之后不受影响
    expect(alignStreamCut("abc **def", 6)).toBe(6);
  });

  it("连续三个星号的串也整体补过", () => {
    expect(alignStreamCut("a***b", 3)).toBe(4);
    expect(alignStreamCut("a***b", 2)).toBe(4);
  });

  it("代理对向前补过整对不劈开", () => {
    const text = "a😀b";
    // 😀 占两个 UTF-16 单元：a(1) + 代理对(2..3) + b(4)
    expect(alignStreamCut(text, 2)).toBe(3);
    expect(alignStreamCut(text, 3)).toBe(3);
  });

  it("CJK 与英文混排只对英文词对齐", () => {
    const text = "加载 config 完成";
    // “config” 起始于索引 3，切在 “conf” 中 → 补到词尾空格（索引 9）
    expect(alignStreamCut(text, 6)).toBe(9);
  });
});

describe("splitStreamTokens 词法切分", () => {
  it("英文按词切分并保留空白", () => {
    const tokens = splitStreamTokens("hello world");
    expect(tokens.filter((t) => t.type === "word").map((t) => t.text)).toEqual(["hello", "world"]);
    expect(tokens.map((t) => t.text).join("")).toBe("hello world");
  });

  it("中文逐字成 token", () => {
    const tokens = splitStreamTokens("你好a");
    expect(tokens.filter((t) => t.type === "word").map((t) => t.text)).toEqual(["你", "好", "a"]);
  });

  it("emoji 代理对作为整体不拆分", () => {
    const tokens = splitStreamTokens("hi😀x");
    const joined = tokens.map((t) => t.text).join("");
    expect(joined).toBe("hi😀x");
    expect(tokens.some((t) => t.text === "😀")).toBe(true);
  });

  it("标点并入前导词成为自然阅读单元", () => {
    const tokens = splitStreamTokens("done, now it's fine.");
    const words = tokens.filter((t) => t.type === "word").map((t) => t.text);
    expect(words).toEqual(["done,", "now", "it's", "fine."]);
    expect(tokens.map((t) => t.text).join("")).toBe("done, now it's fine.");
  });

  it("开头没有前导词时标点独立成 token", () => {
    const tokens = splitStreamTokens("…加载");
    expect(tokens.map((t) => t.text).join("")).toBe("…加载");
    expect(tokens.filter((t) => t.type === "word").map((t) => t.text)).toEqual(["…", "加", "载"]);
  });
});
