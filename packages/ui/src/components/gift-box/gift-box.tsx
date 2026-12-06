"use client";

/**
 * GiftBox：点击系有丝带的礼盒时蝴蝶结缓缓解开、盒盖掀翻并伴随星光升起礼券，再次点击可逆向打包。
 */
import { UxElement } from "../ux-element/index.js";
import { GIFT_BOX_SPEC } from "./gift-box.data.js";
import type { GiftBoxProps } from "./gift-box.types.js";

export const GiftBox = (props: GiftBoxProps) => <UxElement spec={GIFT_BOX_SPEC} {...props} />;
