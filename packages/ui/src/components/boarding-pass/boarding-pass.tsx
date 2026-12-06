"use client";

/**
 * BoardingPass：具备 3D 视差倾斜与全息光泽的登机牌卡片，拖拽右侧虚线副券可沿齿孔撕下并回弹。
 */
import { UxElement } from "../ux-element/index.js";
import { BOARDING_PASS_SPEC } from "./boarding-pass.data.js";
import type { BoardingPassProps } from "./boarding-pass.types.js";

export const BoardingPass = (props: BoardingPassProps) => (
  <UxElement spec={BOARDING_PASS_SPEC} {...props} />
);
