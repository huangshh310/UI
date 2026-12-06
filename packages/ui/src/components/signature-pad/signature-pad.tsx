"use client";

/**
 * SignaturePad：根据书写速度自动调节笔触粗细的手写签名板，完成后可将笔迹盖印为红色签章。
 */
import { UxElement } from "../ux-element/index.js";
import { SIGNATURE_PAD_SPEC } from "./signature-pad.data.js";
import type { SignaturePadProps } from "./signature-pad.types.js";

export const SignaturePad = (props: SignaturePadProps) => (
  <UxElement spec={SIGNATURE_PAD_SPEC} {...props} />
);
