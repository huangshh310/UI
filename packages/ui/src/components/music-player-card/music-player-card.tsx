"use client";

/**
 * MusicPlayerCard：黑胶唱片机播放卡片，点击播放时唱片滑出旋转且唱针落下，支持切歌换封面与进度条拖拽。
 */
import { UxElement } from "../ux-element/index.js";
import { MUSIC_PLAYER_CARD_SPEC } from "./music-player-card.data.js";
import type { MusicPlayerCardProps } from "./music-player-card.types.js";

export const MusicPlayerCard = (props: MusicPlayerCardProps) => (
  <UxElement spec={MUSIC_PLAYER_CARD_SPEC} {...props} />
);
