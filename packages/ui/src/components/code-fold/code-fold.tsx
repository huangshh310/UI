"use client";

/**
 * CodeFold：支持按函数逐块折叠与展开的代码编辑器，折叠函数体后左侧行号自动跳过隐藏行保持准确。
 */
import { UxElement } from "../ux-element/index.js";
import { CODE_FOLD_SPEC } from "./code-fold.data.js";
import type { CodeFoldProps } from "./code-fold.types.js";

export const CodeFold = (props: CodeFoldProps) => <UxElement spec={CODE_FOLD_SPEC} {...props} />;
