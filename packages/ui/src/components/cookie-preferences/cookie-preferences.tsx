"use client";

/**
 * CookiePreferences：与上方曲奇联动的偏好设置面板，每开启一个开关便往曲奇上压入一颗巧克力豆，保存时欢快跃起。
 */
import { UxElement } from "../ux-element/index.js";
import { COOKIE_PREFERENCES_SPEC } from "./cookie-preferences.data.js";
import type { CookiePreferencesProps } from "./cookie-preferences.types.js";

export const CookiePreferences = (props: CookiePreferencesProps) => (
  <UxElement spec={COOKIE_PREFERENCES_SPEC} {...props} />
);
