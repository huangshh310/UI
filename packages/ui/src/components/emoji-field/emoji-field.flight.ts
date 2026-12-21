/**
 * EmojiField 表情弧线飞入动效 Hook：精准测算输入框文本宽度落点。
 */
import { type RefObject, useCallback, useEffect, useRef, useState } from "react";

export interface EfFlightItem {
  id: number;
  char: string;
  sx: number;
  sy: number;
  mx: number;
  my: number;
  ex: number;
  ey: number;
}

export const prefersEfReducedMotion = (): boolean =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const measureComposerTextWidth = (composer: HTMLInputElement): number => {
  const text = composer.value;
  if (!text) return 2;
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return text.length * 10;
  const style = window.getComputedStyle(composer);
  ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  return ctx.measureText(text).width;
};

const computeFlightTrajectory = (
  root: HTMLDivElement,
  canvas: HTMLCanvasElement,
  composer: HTMLInputElement,
  localX: number,
  localY: number,
) => {
  const rootRect = root.getBoundingClientRect();
  const canvasRect = canvas.getBoundingClientRect();
  const composerRect = composer.getBoundingClientRect();
  if (canvasRect.width === 0 || composerRect.width === 0) return null;

  const sx = canvasRect.left - rootRect.left + localX - 12;
  const sy = canvasRect.top - rootRect.top + localY - 12;
  const textWidth = measureComposerTextWidth(composer);
  const charOffset = Math.min(composerRect.width - 24, textWidth + 2);
  const ex = composerRect.left - rootRect.left + charOffset;
  const ey = composerRect.top - rootRect.top + composerRect.height / 2 - 12;
  return { sx, sy, mx: (sx + ex) / 2, my: Math.min(sy, ey) - 42, ex, ey };
};

export const useEfFlights = ({
  rootRef,
  canvasRef,
  composerRef,
}: {
  rootRef: RefObject<HTMLDivElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  composerRef: RefObject<HTMLInputElement | null>;
}) => {
  const [flights, setFlights] = useState<EfFlightItem[]>([]);
  const seqRef = useRef(0);
  const timersRef = useRef<number[]>([]);

  useEffect(
    () => () => {
      for (const id of timersRef.current) window.clearTimeout(id);
    },
    [],
  );

  const launch = useCallback(
    (char: string, localX: number, localY: number, onArrive: () => void) => {
      const root = rootRef.current;
      const canvas = canvasRef.current;
      const composer = composerRef.current;
      if (!root || !canvas || !composer || prefersEfReducedMotion()) {
        onArrive();
        return;
      }
      const arc = computeFlightTrajectory(root, canvas, composer, localX, localY);
      if (!arc) {
        onArrive();
        return;
      }
      const id = ++seqRef.current;
      setFlights((prev) => [...prev, { id, char, ...arc }]);
      const timer = window.setTimeout(() => {
        setFlights((prev) => prev.filter((item) => item.id !== id));
        onArrive();
      }, 390);
      timersRef.current.push(timer);
    },
    [canvasRef, composerRef, rootRef],
  );

  return { flights, launch };
};
