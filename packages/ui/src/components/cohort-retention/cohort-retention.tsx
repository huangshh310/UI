"use client";

/**
 * CohortRetention：以深浅色阶直观呈现各周注册用户留存率的同期群表，点击任意单元格高亮当期留存数据。
 */
import { UxElement } from "../ux-element/index.js";
import { COHORT_RETENTION_SPEC } from "./cohort-retention.data.js";
import type { CohortRetentionProps } from "./cohort-retention.types.js";

export const CohortRetention = (props: CohortRetentionProps) => (
  <UxElement spec={COHORT_RETENTION_SPEC} {...props} />
);
