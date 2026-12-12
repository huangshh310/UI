/**
 * ScrollSpring 的运行时状态与写入账本：弹簧帧循环的共享内存。
 *
 * 账本语义是本组件识别「手动接管」的唯一依据：滚轮与按键有各自的事件
 * 通道解绑，拖拽滚动条没有——它只表现为 scrollTop 出现在了控制器没写过
 * 的位置。所以控制器的每一次写入都必须记账，读取侧按账本对照实际位置。
 */
import { createFollowSpring, type FollowSpring } from "./scroll-spring-math.js";

/**
 * 拖拽滚动条（或其他非滚轮输入）偏离弹簧写入位置的容忍阈值（px）。
 * 浮点与亚像素四舍五入的噪声远小于 2px，而任何真实的手动回拉一步就超过它。
 */
export const USER_SCROLL_DEVIATION_PX = 2;

export interface ScrollSpringRuntime {
  spring: FollowSpring;
  raf: number;
  lastTime: number;
  /** 自上个帧片以来内容末端新长出的像素（可负） */
  pendingGrowth: number;
  /** 上次测量到的 scrollHeight，用于推算增长量 */
  lastScrollHeight: number;
  /**
   * 控制器上一次写入的 scrollTop。
   * 与事件通道互补：拖拽滚动条只表现为「位置落在了没写过的地方」。
   */
  lastWrittenTop: number;
}

export const createRuntime = (el: HTMLElement): ScrollSpringRuntime => ({
  spring: createFollowSpring(),
  raf: 0,
  lastTime: 0,
  pendingGrowth: 0,
  lastScrollHeight: el.scrollHeight,
  lastWrittenTop: el.scrollTop,
});

/** 控制器的全部 scrollTop 写入都经过账本：手动接管的识别依赖写入位置与实际位置的对照 */
export const writeTop = (el: HTMLElement, runtime: ScrollSpringRuntime, value: number) => {
  el.scrollTop = value;
  runtime.lastWrittenTop = value;
};

/**
 * 识别用户的手动接管：scrollTop 落在了控制器没写过的位置。
 * 必须在弹簧每次写入「之前」检测——浏览器先跑 rAF 再派发 scroll 事件，
 * 只在事件里检测时弹簧已经回拉并把账本回写，偏差被自己的下一步抹掉。
 *
 * 偏差按方向区分语义：
 * - 向上（负偏差）且已离开底部：用户主动远离末端，接管成立；
 * - 向下（正偏差）不是接管——End 键回底、向底部方向的拖拽与弹簧同向，
 *   弹簧继续追赶即收敛，无需解绑；
 * - 贴着底部（无论方向）不是接管——内容收缩时浏览器把 scrollTop 钳到
 *   新最大值的回退也表现为负偏差，但位置停在底部说明用户没有离开。
 */
export const userTookOver = (el: HTMLElement, runtime: ScrollSpringRuntime): boolean => {
  const deviation = el.scrollTop - runtime.lastWrittenTop;
  if (deviation >= 0) return false;
  if (Math.abs(deviation) <= USER_SCROLL_DEVIATION_PX) return false;
  const maxTop = Math.max(0, el.scrollHeight - el.clientHeight);
  return el.scrollTop < maxTop - 1;
};
