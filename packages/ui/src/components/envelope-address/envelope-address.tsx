"use client";

/**
 * EnvelopeAddress：直接在信封表面编辑收件人姓名与地址，排版字体实时原位更新，所见即所得。
 */
import { UxElement } from "../ux-element/index.js";
import { ENVELOPE_ADDRESS_SPEC } from "./envelope-address.data.js";
import type { EnvelopeAddressProps } from "./envelope-address.types.js";

export const EnvelopeAddress = (props: EnvelopeAddressProps) => (
  <UxElement spec={ENVELOPE_ADDRESS_SPEC} {...props} />
);
