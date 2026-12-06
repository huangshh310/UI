"use client";

/**
 * StorageMeter：按文件类别切分的存储占用进度条，悬停分段或图例时对应区块放大并滚动切换精确占比。
 */
import { UxElement } from "../ux-element/index.js";
import { STORAGE_METER_SPEC } from "./storage-meter.data.js";
import type { StorageMeterProps } from "./storage-meter.types.js";

export const StorageMeter = (props: StorageMeterProps) => (
  <UxElement spec={STORAGE_METER_SPEC} {...props} />
);
