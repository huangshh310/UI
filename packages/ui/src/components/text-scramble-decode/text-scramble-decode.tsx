"use client";

/**
 * TextScrambleDecode：切换文案时所有字符位先随机乱码跳动再从左向右逐个解码落定，支持悬停重播与三档速度。
 */
import { UxElement } from "../ux-element/index.js";
import { TEXT_SCRAMBLE_DECODE_SPEC } from "./text-scramble-decode.data.js";
import type { TextScrambleDecodeProps } from "./text-scramble-decode.types.js";

export const TextScrambleDecode = (props: TextScrambleDecodeProps) => (
  <UxElement spec={TEXT_SCRAMBLE_DECODE_SPEC} {...props} />
);
