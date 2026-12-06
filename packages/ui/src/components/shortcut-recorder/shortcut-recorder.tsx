"use client";

/**
 * ShortcutRecorder：通过直接按键录制快捷键的输入框，点击键帽并按下修饰组合键即可完成绑定。
 */
import { UxElement } from "../ux-element/index.js";
import { SHORTCUT_RECORDER_SPEC } from "./shortcut-recorder.data.js";
import type { ShortcutRecorderProps } from "./shortcut-recorder.types.js";

export const ShortcutRecorder = (props: ShortcutRecorderProps) => (
  <UxElement spec={SHORTCUT_RECORDER_SPEC} {...props} />
);
