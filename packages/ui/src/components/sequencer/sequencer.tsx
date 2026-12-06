"use client";

/**
 * Sequencer：支持底鼓、军鼓和踩镲的三行八步鼓机编曲器，点击步格即可编排节奏并播放。
 */
import { UxElement } from "../ux-element/index.js";
import { SEQUENCER_SPEC } from "./sequencer.data.js";
import type { SequencerProps } from "./sequencer.types.js";

export const Sequencer = (props: SequencerProps) => <UxElement spec={SEQUENCER_SPEC} {...props} />;
