"use client";

/**
 * KeyRotation：分步演示 API 密钥轮换的安全保险库，新密钥启用同时旧密钥进入宽限期并在下一步彻底吊销。
 */
import { UxElement } from "../ux-element/index.js";
import { KEY_ROTATION_SPEC } from "./key-rotation.data.js";
import type { KeyRotationProps } from "./key-rotation.types.js";

export const KeyRotation = (props: KeyRotationProps) => (
  <UxElement spec={KEY_ROTATION_SPEC} {...props} />
);
