"use client";

/**
 * IsoDataBlocks：3D 等轴测数据柱状城市图，切换指标时柱高呈波浪起伏变化，悬停色块聚焦其所在行列并浮现数值。
 */
import { UxElement } from "../ux-element/index.js";
import { ISO_DATA_BLOCKS_SPEC } from "./iso-data-blocks.data.js";
import type { IsoDataBlocksProps } from "./iso-data-blocks.types.js";

export const IsoDataBlocks = (props: IsoDataBlocksProps) => (
  <UxElement spec={ISO_DATA_BLOCKS_SPEC} {...props} />
);
