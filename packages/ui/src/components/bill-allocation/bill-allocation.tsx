"use client";

/**
 * BillAllocation：按权重比例自动分摊总金额的账单拆分器，修改任一成员份额时所有人数额同步重算。
 */
import { UxElement } from "../ux-element/index.js";
import { BILL_ALLOCATION_SPEC } from "./bill-allocation.data.js";
import type { BillAllocationProps } from "./bill-allocation.types.js";

export const BillAllocation = (props: BillAllocationProps) => (
  <UxElement spec={BILL_ALLOCATION_SPEC} {...props} />
);
