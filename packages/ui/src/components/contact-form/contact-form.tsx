"use client";

/**
 * ContactForm：提交后整张表单折叠为信封、合盖加盖爱心火漆印并振翅飞走的联系表单，留白显示已发送。
 */
import { UxElement } from "../ux-element/index.js";
import { CONTACT_FORM_SPEC } from "./contact-form.data.js";
import type { ContactFormProps } from "./contact-form.types.js";

export const ContactForm = (props: ContactFormProps) => (
  <UxElement spec={CONTACT_FORM_SPEC} {...props} />
);
