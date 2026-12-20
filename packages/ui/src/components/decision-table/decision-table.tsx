"use client";

/**
 * DecisionTable：按 DMN 决策表逐条检查请求，并解释命中的规则与输出。
 */
import type { DecisionTableData, DecisionTableProps } from "./decision-table.types.js";
import { DecisionTableView } from "./decision-table.view.js";

export function DecisionTable<TSource = DecisionTableData>(props: DecisionTableProps<TSource>) {
  return <DecisionTableView {...props} />;
}
