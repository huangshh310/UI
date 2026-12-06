"use client";

/**
 * CsvMapping：将导入表格列与系统目标字段逐一关联的 CSV 映射器，若两列指向同一字段会即时发出冲突警告。
 */
import { UxElement } from "../ux-element/index.js";
import { CSV_MAPPING_SPEC } from "./csv-mapping.data.js";
import type { CsvMappingProps } from "./csv-mapping.types.js";

export const CsvMapping = (props: CsvMappingProps) => (
  <UxElement spec={CSV_MAPPING_SPEC} {...props} />
);
