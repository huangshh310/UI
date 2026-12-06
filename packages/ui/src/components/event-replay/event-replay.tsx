"use client";

/**
 * EventReplay：还原用户在表单上的光标轨迹、点击涟漪与逐字输入过程，底部时间轴支持拖拽定位。
 */
import { UxElement } from "../ux-element/index.js";
import { EVENT_REPLAY_SPEC } from "./event-replay.data.js";
import type { EventReplayProps } from "./event-replay.types.js";

export const EventReplay = (props: EventReplayProps) => (
  <UxElement spec={EVENT_REPLAY_SPEC} {...props} />
);
