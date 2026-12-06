"use client";

/**
 * GlassMusicPlayer：以专辑封面色调为背光的毛玻璃迷你音乐播放器，播放时封面弹性放大且进度条可拖拽调节。
 */
import { UxElement } from "../ux-element/index.js";
import { GLASS_MUSIC_PLAYER_SPEC } from "./glass-music-player.data.js";
import type { GlassMusicPlayerProps } from "./glass-music-player.types.js";

export const GlassMusicPlayer = (props: GlassMusicPlayerProps) => (
  <UxElement spec={GLASS_MUSIC_PLAYER_SPEC} {...props} />
);
