/**
 * 共享秒级 tick 源：全应用多个计时文本共用一条 1s interval。
 *
 * 设计灵感来自 t3code（MIT）的 client-runtime/clock 与 tickTextContent：
 * 走字文本通过订阅直写 DOM textContent，不触发 React 重渲染。
 * 首个订阅者到达时启动，最后一个退订后停止，避免后台空转。
 */
type TickListener = () => void;

const listeners = new Set<TickListener>();
let intervalId: number | null = null;

/** 订阅秒级 tick，返回退订函数 */
const subscribe = (listener: TickListener): (() => void) => {
  listeners.add(listener);
  if (intervalId === null) {
    intervalId = window.setInterval(() => {
      for (const fn of listeners) fn();
    }, 1000);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && intervalId !== null) {
      window.clearInterval(intervalId);
      intervalId = null;
    }
  };
};

/**
 * 生成一个 ref 回调：挂载时立即写入 format(Date.now())，
 * live 为真时随共享秒级 tick 持续直写 textContent（仅内容变化时才赋值）。
 */
export function tickTextContent(
  format: (nowMs: number) => string,
  live: boolean,
): (node: HTMLElement | null) => void | (() => void) {
  return (node) => {
    if (!node) return;
    const write = () => {
      const text = format(Date.now());
      if (node.textContent !== text) node.textContent = text;
    };
    write();
    // React 19 的 ref 回调支持返回清理函数：换绑或卸载时自动退订
    if (live) return subscribe(write);
    return undefined;
  };
}
