"use client";

/**
 * DeliveryCutoff：商品页实时配送截止倒计时条，切换至偏远地区时自动顺延送达日期并在物流节点插入轮渡环节。
 */
import { UxElement } from "../ux-element/index.js";
import { DELIVERY_CUTOFF_SPEC } from "./delivery-cutoff.data.js";
import type { DeliveryCutoffProps } from "./delivery-cutoff.types.js";

export const DeliveryCutoff = (props: DeliveryCutoffProps) => (
  <UxElement spec={DELIVERY_CUTOFF_SPEC} {...props} />
);
