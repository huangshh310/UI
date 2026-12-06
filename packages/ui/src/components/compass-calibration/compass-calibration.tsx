"use client";

/**
 * CompassCalibration：对比传感器读数与参考航向偏差的指南针组件，调整参考角度并点击校准即可将指针归零对齐。
 */
import { UxElement } from "../ux-element/index.js";
import { COMPASS_CALIBRATION_SPEC } from "./compass-calibration.data.js";
import type { CompassCalibrationProps } from "./compass-calibration.types.js";

export const CompassCalibration = (props: CompassCalibrationProps) => (
  <UxElement spec={COMPASS_CALIBRATION_SPEC} {...props} />
);
