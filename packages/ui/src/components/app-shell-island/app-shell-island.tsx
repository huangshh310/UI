"use client";

/**
 * AppShellIsland：纯白主画布配双侧灰底圆角岛式面板的三栏应用外壳。
 */
import { cn } from "@matt-ui/utils";
import { AppShell } from "../app-shell-inset/index.js";
import type { AppShellIslandData, AppShellIslandProps } from "./app-shell-island.types.js";
import { appShellIslandFrameClass } from "./app-shell-island.variants.js";

export const AppShellIsland = <TSource = AppShellIslandData,>({
  className,
  ...props
}: AppShellIslandProps<TSource>) => (
  <AppShell {...props} frame="island" className={cn(appShellIslandFrameClass, className)} />
);
