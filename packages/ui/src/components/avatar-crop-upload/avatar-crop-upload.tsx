"use client";

/**
 * AvatarCropUpload：支持拖拽取景、滚轮或滑块缩放与旋转的圆形头像裁剪编辑器，保存后飞入头像位。
 */
import { UxElement } from "../ux-element/index.js";
import { AVATAR_CROP_UPLOAD_SPEC } from "./avatar-crop-upload.data.js";
import type { AvatarCropUploadProps } from "./avatar-crop-upload.types.js";

export const AvatarCropUpload = (props: AvatarCropUploadProps) => (
  <UxElement spec={AVATAR_CROP_UPLOAD_SPEC} {...props} />
);
