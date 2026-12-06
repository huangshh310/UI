"use client";

/**
 * DocumentNotes：为正文每句话挂载专属旁注的批注编辑器，点击句末加号即可原地展开或收起对应便签并留存内容。
 */
import { UxElement } from "../ux-element/index.js";
import { DOCUMENT_NOTES_SPEC } from "./document-notes.data.js";
import type { DocumentNotesProps } from "./document-notes.types.js";

export const DocumentNotes = (props: DocumentNotesProps) => (
  <UxElement spec={DOCUMENT_NOTES_SPEC} {...props} />
);
