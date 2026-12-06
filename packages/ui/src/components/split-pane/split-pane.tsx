"use client";

/**
 * SplitPane：支持文档与预览并排展示的分栏工作区，可通过拖拽分割线或键盘方向键调整比例。
 */
import { UxElement } from "../ux-element/index.js";
import { SPLIT_PANE_SPEC } from "./split-pane.data.js";
import type { SplitPaneProps } from "./split-pane.types.js";

export const SplitPane = (props: SplitPaneProps) => <UxElement spec={SPLIT_PANE_SPEC} {...props} />;
