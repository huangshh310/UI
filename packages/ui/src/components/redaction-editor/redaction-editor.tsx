"use client";

/**
 * RedactionEditor：文档敏感信息涂黑编辑器，点击高亮标注的姓名或邮箱片段即可将其涂黑隐藏，再次点击可恢复显示。
 */
import { UxElement } from "../ux-element/index.js";
import { REDACTION_EDITOR_SPEC } from "./redaction-editor.data.js";
import type { RedactionEditorProps } from "./redaction-editor.types.js";

export const RedactionEditor = (props: RedactionEditorProps) => (
  <UxElement spec={REDACTION_EDITOR_SPEC} {...props} />
);
