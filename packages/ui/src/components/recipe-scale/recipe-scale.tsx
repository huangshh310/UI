"use client";

/**
 * RecipeScale：食谱份量换算卡片根据设定的用餐人数按等比例实时重算所有食材用量，方便快速调整烹饪备料清单。
 */
import { UxElement } from "../ux-element/index.js";
import { RECIPE_SCALE_SPEC } from "./recipe-scale.data.js";
import type { RecipeScaleProps } from "./recipe-scale.types.js";

export const RecipeScale = (props: RecipeScaleProps) => (
  <UxElement spec={RECIPE_SCALE_SPEC} {...props} />
);
