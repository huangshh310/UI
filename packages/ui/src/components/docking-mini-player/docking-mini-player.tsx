"use client";

/**
 * DockingMiniPlayer：页面下滚离开视口时自动缩为底部迷你播放条的播客播放器，保持播放进度且点击即可回顶展开。
 */
import { UxElement } from "../ux-element/index.js";
import { DOCKING_MINI_PLAYER_SPEC } from "./docking-mini-player.data.js";
import type { DockingMiniPlayerProps } from "./docking-mini-player.types.js";

export const DockingMiniPlayer = (props: DockingMiniPlayerProps) => (
  <UxElement spec={DOCKING_MINI_PLAYER_SPEC} {...props} />
);
