"use client";

/**
 * NewsletterSubscribe：邮件订阅表单支持格式校验与晃动纠错，订阅成功后按钮收缩为对勾并飞出带心形封口的信封。
 */
import { UxElement } from "../ux-element/index.js";
import { NEWSLETTER_SUBSCRIBE_SPEC } from "./newsletter-subscribe.data.js";
import type { NewsletterSubscribeProps } from "./newsletter-subscribe.types.js";

export const NewsletterSubscribe = (props: NewsletterSubscribeProps) => (
  <UxElement spec={NEWSLETTER_SUBSCRIBE_SPEC} {...props} />
);
