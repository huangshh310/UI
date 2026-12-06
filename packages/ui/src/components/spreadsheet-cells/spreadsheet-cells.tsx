"use client";

/**
 * SpreadsheetCells：支持实时计算汇总的轻量表格单元格，修改任意数值后每列小计与总计同步刷新。
 */
import { UxElement } from "../ux-element/index.js";
import { SPREADSHEET_CELLS_SPEC } from "./spreadsheet-cells.data.js";
import type { SpreadsheetCellsProps } from "./spreadsheet-cells.types.js";

export const SpreadsheetCells = (props: SpreadsheetCellsProps) => (
  <UxElement spec={SPREADSHEET_CELLS_SPEC} {...props} />
);
