"use client";

/**
 * DecisionTable：按 DMN 决策表逐条检查请求，并解释命中的规则与输出。
 */
import type { DecisionTableProps } from "./decision-table.types.js";
import { DecisionTableView } from "./decision-table.view.js";

export const DecisionTable = (props: DecisionTableProps) => <DecisionTableView {...props} />;
