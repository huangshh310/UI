/**
 * use-live-tick：useSyncExternalStore 订阅模块级秒表的实时时钟。
 * 首次渲染时尚未订阅快照为空，挂载后 subscribe 立即触发一次计时重渲染；
 * 纯展示位同步空值不会产生裸 render 可见的闪烁（React 同步收敛 effect 重渲染）。
 * 模块级单例秒表保证同页多个活动实例共享一次 interval。
 */
import { useSyncExternalStore } from "react";

const subscribers = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;
let tickStamp = 0;

const tick = () => {
  tickStamp = Date.now();
  subscribers.forEach((notify) => notify());
};

const subscribeClock = (notify: () => void) => {
  subscribers.add(notify);
  if (!timer) timer = setInterval(tick, 1000);
  if (tickStamp === 0) tickStamp = Date.now();
  return () => {
    subscribers.delete(notify);
    if (subscribers.size === 0 && timer) {
      clearInterval(timer);
      timer = undefined;
    }
  };
};

const readClock = () => tickStamp;

const noSubscribe = () => () => {};

export const useLiveNow = (active: boolean): number | undefined => {
  const stamp = useSyncExternalStore(
    active ? subscribeClock : noSubscribe,
    active ? readClock : () => 0,
    () => 0,
  );
  return active && stamp > 0 ? stamp : undefined;
};
