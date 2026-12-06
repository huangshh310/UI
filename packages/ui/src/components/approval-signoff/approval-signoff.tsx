"use client";

/**
 * ApprovalSignoff：按起草、复核与批准顺序依次盖章确认的三步审批签名条，完成后支持重置重演流程。
 */
import { UxElement } from "../ux-element/index.js";
import { APPROVAL_SIGNOFF_SPEC } from "./approval-signoff.data.js";
import type { ApprovalSignoffProps } from "./approval-signoff.types.js";

export const ApprovalSignoff = (props: ApprovalSignoffProps) => (
  <UxElement spec={APPROVAL_SIGNOFF_SPEC} {...props} />
);
