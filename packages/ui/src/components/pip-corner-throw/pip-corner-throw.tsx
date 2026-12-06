"use client";

/**
 * PipCornerThrow：画中画小窗投掷交互，最小化后播放器缩至右下角，拖拽甩出可按速度吸附至四角或半贴边隐藏。
 */
import { UxElement } from "../ux-element/index.js";
import { PIP_CORNER_THROW_SPEC } from "./pip-corner-throw.data.js";
import type { PipCornerThrowProps } from "./pip-corner-throw.types.js";

export const PipCornerThrow = (props: PipCornerThrowProps) => (
  <UxElement spec={PIP_CORNER_THROW_SPEC} {...props} />
);
