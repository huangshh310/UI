"use client";

/**
 * FlowField：生成式粒子流场画布，无数微粒沿无形气流滑行留下丝滑轨迹，悬停可汇聚为局部漩涡。
 */
import { UxElement } from "../ux-element/index.js";
import { FLOW_FIELD_SPEC } from "./flow-field.data.js";
import type { FlowFieldProps } from "./flow-field.types.js";

export const FlowField = (props: FlowFieldProps) => <UxElement spec={FLOW_FIELD_SPEC} {...props} />;
