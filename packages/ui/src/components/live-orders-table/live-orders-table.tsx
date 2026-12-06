"use client";

/**
 * LiveOrdersTable：实时订单流入数据表，新订单在顶部滑入高亮并支持点击表头动态重排，暂停后积压条数可批量释放。
 */
import { UxElement } from "../ux-element/index.js";
import { LIVE_ORDERS_TABLE_SPEC } from "./live-orders-table.data.js";
import type { LiveOrdersTableProps } from "./live-orders-table.types.js";

export const LiveOrdersTable = (props: LiveOrdersTableProps) => (
  <UxElement spec={LIVE_ORDERS_TABLE_SPEC} {...props} />
);
