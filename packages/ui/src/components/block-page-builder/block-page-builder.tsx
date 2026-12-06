"use client";

/**
 * BlockPageBuilder：积木式页面搭建器，点击左侧区块类型即可展开至右侧画布并支持上下重排与删除。
 */
import { UxElement } from "../ux-element/index.js";
import { BLOCK_PAGE_BUILDER_SPEC } from "./block-page-builder.data.js";
import type { BlockPageBuilderProps } from "./block-page-builder.types.js";

export const BlockPageBuilder = (props: BlockPageBuilderProps) => (
  <UxElement spec={BLOCK_PAGE_BUILDER_SPEC} {...props} />
);
