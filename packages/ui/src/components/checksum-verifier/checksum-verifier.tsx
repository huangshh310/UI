"use client";

/**
 * ChecksumVerifier：实时计算文档哈希摘要并与原始校验和比对的验证器，改动任意字符即刻标出不匹配警报。
 */
import { UxElement } from "../ux-element/index.js";
import { CHECKSUM_VERIFIER_SPEC } from "./checksum-verifier.data.js";
import type { ChecksumVerifierProps } from "./checksum-verifier.types.js";

export const ChecksumVerifier = (props: ChecksumVerifierProps) => (
  <UxElement spec={CHECKSUM_VERIFIER_SPEC} {...props} />
);
