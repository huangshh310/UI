"use client";

/**
 * AddressSearch：输入街道名即展开高匹配度地址列表，选中后自动填入邮编与地址并聚焦门牌输入。
 */
import { UxElement } from "../ux-element/index.js";
import { ADDRESS_SEARCH_SPEC } from "./address-search.data.js";
import type { AddressSearchProps } from "./address-search.types.js";

export const AddressSearch = (props: AddressSearchProps) => (
  <UxElement spec={ADDRESS_SEARCH_SPEC} {...props} />
);
