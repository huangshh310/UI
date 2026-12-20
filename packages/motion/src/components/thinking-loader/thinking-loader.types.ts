import type { ComponentProps } from "react";

export type ThinkingLoaderSize = "sm" | "md";
export type ThinkingLoaderVariant = "pill" | "plain";
export type ThinkingLoaderSurface = "clean" | "classic";

export interface ThinkingLoaderProps extends Omit<ComponentProps<"output">, "children"> {
  phases?: readonly string[];
  interval?: number;
  phase?: number;
  loop?: boolean;
  done?: boolean;
  doneLabel?: string | ((seconds: number) => string);
  size?: ThinkingLoaderSize;
  variant?: ThinkingLoaderVariant;
  surface?: ThinkingLoaderSurface;
}
