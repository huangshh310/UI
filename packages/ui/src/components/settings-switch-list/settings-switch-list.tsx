"use client";

/**
 * SettingsSwitchList：开启开关后在下方展开详细频率设置，点击全部关闭时条目从上至下依次复位。
 */
import { UxElement } from "../ux-element/index.js";
import { SETTINGS_SWITCH_LIST_SPEC } from "./settings-switch-list.data.js";
import type { SettingsSwitchListProps } from "./settings-switch-list.types.js";

export const SettingsSwitchList = (props: SettingsSwitchListProps) => (
  <UxElement spec={SETTINGS_SWITCH_LIST_SPEC} {...props} />
);
