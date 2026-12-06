"use client";

/**
 * DomainSearch：输入域名后依次检测常见后缀的可用性与价格，支持直接加购或标识已被占用。
 */
import { UxElement } from "../ux-element/index.js";
import { DOMAIN_SEARCH_SPEC } from "./domain-search.data.js";
import type { DomainSearchProps } from "./domain-search.types.js";

export const DomainSearch = (props: DomainSearchProps) => (
  <UxElement spec={DOMAIN_SEARCH_SPEC} {...props} />
);
