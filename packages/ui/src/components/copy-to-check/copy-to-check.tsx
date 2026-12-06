"use client";

/**
 * CopyToCheck：一键复制安装命令的动态按钮，点击后图标重绘为对勾并伴随扫光掠过命令与已复制气泡提示。
 */
import { UxElement } from "../ux-element/index.js";
import { COPY_TO_CHECK_SPEC } from "./copy-to-check.data.js";
import type { CopyToCheckProps } from "./copy-to-check.types.js";

export const CopyToCheck = (props: CopyToCheckProps) => (
  <UxElement spec={COPY_TO_CHECK_SPEC} {...props} />
);
