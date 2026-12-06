"use client";

/**
 * PopulationPyramid：跨世纪人口金字塔动态演变图，左右对比男女各年龄段占比，可拖动年份条追踪特定队列并悬停看详情。
 */
import { UxElement } from "../ux-element/index.js";
import { POPULATION_PYRAMID_SPEC } from "./population-pyramid.data.js";
import type { PopulationPyramidProps } from "./population-pyramid.types.js";

export const PopulationPyramid = (props: PopulationPyramidProps) => (
  <UxElement spec={POPULATION_PYRAMID_SPEC} {...props} />
);
