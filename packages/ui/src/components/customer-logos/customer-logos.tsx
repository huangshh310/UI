"use client";

/**
 * CustomerLogos：两端渐隐缓缓流动的客户标识展示带，鼠标悬停时平滑减速静止并单独锐化指针所在的标志。
 */
import { UxElement } from "../ux-element/index.js";
import { CUSTOMER_LOGOS_SPEC } from "./customer-logos.data.js";
import type { CustomerLogosProps } from "./customer-logos.types.js";

export const CustomerLogos = (props: CustomerLogosProps) => (
  <UxElement spec={CUSTOMER_LOGOS_SPEC} {...props} />
);
