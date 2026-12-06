"use client";

/**
 * LocaleSwitch：站点页头多语言切换器，选中语言后整页菜单、标题与按钮文字自上而下依次换入并自适应宽度。
 */
import { UxElement } from "../ux-element/index.js";
import { LOCALE_SWITCH_SPEC } from "./locale-switch.data.js";
import type { LocaleSwitchProps } from "./locale-switch.types.js";

export const LocaleSwitch = (props: LocaleSwitchProps) => (
  <UxElement spec={LOCALE_SWITCH_SPEC} {...props} />
);
