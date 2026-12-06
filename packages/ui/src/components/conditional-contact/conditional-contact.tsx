"use client";

/**
 * ConditionalContact：按咨询类型动态变形的联系表单，切换主题时字段平滑重排并支持上传截图与字数进度环。
 */
import { UxElement } from "../ux-element/index.js";
import { CONDITIONAL_CONTACT_SPEC } from "./conditional-contact.data.js";
import type { ConditionalContactProps } from "./conditional-contact.types.js";

export const ConditionalContact = (props: ConditionalContactProps) => (
  <UxElement spec={CONDITIONAL_CONTACT_SPEC} {...props} />
);
