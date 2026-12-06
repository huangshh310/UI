"use client";

/**
 * PhoneCountryInput：支持国家区号搜索的手机号输入框，切换国家时旗帜与区号旋转更新，已输号码自动按当地格式重排。
 */
import { UxElement } from "../ux-element/index.js";
import { PHONE_COUNTRY_INPUT_SPEC } from "./phone-country-input.data.js";
import type { PhoneCountryInputProps } from "./phone-country-input.types.js";

export const PhoneCountryInput = (props: PhoneCountryInputProps) => (
  <UxElement spec={PHONE_COUNTRY_INPUT_SPEC} {...props} />
);
