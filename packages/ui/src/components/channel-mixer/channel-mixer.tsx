"use client";

/**
 * ChannelMixer：人声、配乐与环境音三通道混音器，拖动推子调节音量比例或点击通道名称快速切换静音。
 */
import { UxElement } from "../ux-element/index.js";
import { CHANNEL_MIXER_SPEC } from "./channel-mixer.data.js";
import type { ChannelMixerProps } from "./channel-mixer.types.js";

export const ChannelMixer = (props: ChannelMixerProps) => (
  <UxElement spec={CHANNEL_MIXER_SPEC} {...props} />
);
