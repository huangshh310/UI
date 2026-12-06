"use client";

/**
 * RuleBuilder：受众筛选条件分支编辑器，通过且或逻辑组合购买次数与地域条件，修改条件值或逻辑符即刻重算人数。
 */
import { UxElement } from "../ux-element/index.js";
import { RULE_BUILDER_SPEC } from "./rule-builder.data.js";
import type { RuleBuilderProps } from "./rule-builder.types.js";

export const RuleBuilder = (props: RuleBuilderProps) => (
  <UxElement spec={RULE_BUILDER_SPEC} {...props} />
);
