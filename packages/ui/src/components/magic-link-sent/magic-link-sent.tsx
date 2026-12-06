"use client";

/**
 * MagicLinkSent：信封魔法链接登录流程，点击发送后信纸折入信封飞离屏幕，随后转入带重发倒计时环的查收页。
 */
import { UxElement } from "../ux-element/index.js";
import { MAGIC_LINK_SENT_SPEC } from "./magic-link-sent.data.js";
import type { MagicLinkSentProps } from "./magic-link-sent.types.js";

export const MagicLinkSent = (props: MagicLinkSentProps) => (
  <UxElement spec={MAGIC_LINK_SENT_SPEC} {...props} />
);
