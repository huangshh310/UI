"use client";

/**
 * AppShellFlat：单像素发丝细线分隔的全铺三栏应用外壳。
 */
import { cn } from "@matt-ui/utils";
import { AppShell } from "../app-shell-inset/index.js";
import type { AppShellFlatData, AppShellFlatProps } from "./app-shell-flat.types.js";
import { appShellFlatFrameClass } from "./app-shell-flat.variants.js";

export const AppShellFlat = <TSource = AppShellFlatData,>({
  className,
  ...props
}: AppShellFlatProps<TSource>) => (
  <AppShell {...props} frame="flat" className={cn(appShellFlatFrameClass, className)} />
);
