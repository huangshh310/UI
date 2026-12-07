"use client";

/**
 * UxElement：承载自包含交互式 UI 元素的 React 宿主组件。
 *
 * 自动桥接 matt-ui 与消费方的浅色/深色 Design Token、引用计数管理作用域 CSS、
 * 支持 SSR 首屏语义输出与等比缩放适配，并在 React 严格模式与卸载时完整回收所有资源。
 */
import { cn } from "@matt-ui/utils";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import type { UxElementProps } from "./ux-element.types.js";
import { mountUxElement } from "./ux-runtime.js";
import { ensureUxStyles } from "./ux-tokens.js";

const readMaxHeight = (host: HTMLElement): number | null => {
  const raw = window.getComputedStyle(host).getPropertyValue("--ux-fit-max-h").trim();
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
};

const computeFitMetrics = (
  host: HTMLElement,
  stage: HTMLElement,
): { scale: number; height?: number } | null => {
  const root = stage.firstElementChild as HTMLElement | null;
  if (!root) return null;
  const availableW = host.clientWidth;
  const naturalW = Math.max(stage.offsetWidth, root.offsetWidth);
  const naturalH = Math.max(stage.offsetHeight, root.offsetHeight);
  if (!availableW || !naturalW || !naturalH) return null;

  const maxH = readMaxHeight(host);
  const widthScale = availableW / naturalW;
  const heightScale = maxH ? maxH / naturalH : 1;
  const nextScale = Math.min(1, widthScale, heightScale);
  if (nextScale >= 0.999) return { scale: 1, height: undefined };
  return {
    scale: Number(nextScale.toFixed(4)),
    height: Math.ceil(naturalH * nextScale),
  };
};

const useFitScale = (
  hostRef: RefObject<HTMLDivElement | null>,
  stageRef: RefObject<HTMLDivElement | null>,
  enabled: boolean,
) => {
  const [metrics, setMetrics] = useState<{ scale: number; height?: number }>({ scale: 1 });

  useEffect(() => {
    if (!enabled) return;

    const measure = () => {
      const host = hostRef.current;
      const stage = stageRef.current;
      if (!host || !stage) return;
      const next = computeFitMetrics(host, stage);
      if (!next) return;
      setMetrics((prev) =>
        prev.scale === next.scale && prev.height === next.height ? prev : next,
      );
    };

    const rafId = window.requestAnimationFrame(measure);
    if (typeof ResizeObserver === "undefined") {
      return () => window.cancelAnimationFrame(rafId);
    }
    const observer = new ResizeObserver(measure);
    if (hostRef.current) observer.observe(hostRef.current);
    if (stageRef.current) observer.observe(stageRef.current);
    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [enabled, hostRef, stageRef]);

  return enabled ? metrics : { scale: 1, height: undefined };
};

const useUxMount = (
  stageRef: RefObject<HTMLDivElement | null>,
  spec: UxElementProps["spec"],
  reducedMotion?: boolean,
) => {
  const { id, css, html, script } = spec;
  useEffect(() => {
    const releaseStyles = ensureUxStyles(id, css);
    const stage = stageRef.current;
    if (!stage) return releaseStyles;
    const unmount = mountUxElement(stage, html, script, reducedMotion);
    return () => {
      unmount();
      releaseStyles();
    };
  }, [stageRef, id, css, html, script, reducedMotion]);
};

const mergeHostStyle = (
  scaled: boolean,
  height: number | undefined,
  style: UxElementProps["style"],
) => (scaled && height ? { height, ...style } : style);

const computeStageStyle = (scaled: boolean, scale: number) =>
  scaled ? { transform: `scale(${scale})`, transformOrigin: "center center" } : undefined;

export const UxElement = ({
  spec,
  theme,
  reducedMotion,
  fit = false,
  className,
  style,
  ...props
}: UxElementProps) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useUxMount(stageRef, spec, reducedMotion);
  const { scale, height } = useFitScale(hostRef, stageRef, fit);
  const scaled = fit && scale < 0.999;
  const initialHtml = useMemo(() => ({ __html: spec.html }), [spec.html]);

  return (
    <div
      ref={hostRef}
      data-slot={spec.slug}
      data-ux-id={spec.id}
      data-ux-fit={fit ? "true" : undefined}
      data-theme={theme}
      data-reduced-motion={reducedMotion ? "true" : undefined}
      className={cn(
        "relative flex max-w-full items-center justify-center",
        fit && "w-full min-w-0 overflow-hidden",
        className,
      )}
      style={mergeHostStyle(scaled, height, style)}
      {...props}
    >
      <div
        ref={stageRef}
        data-ux-stage={spec.fluid ? "fluid" : "fixed"}
        className="flex shrink-0 items-center justify-center"
        style={computeStageStyle(scaled, scale)}
        dangerouslySetInnerHTML={initialHtml}
        suppressHydrationWarning
      />
    </div>
  );
};
