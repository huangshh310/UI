"use client";

/**
 * AiImageGenerate：输入提示词生成四宫格图像，噪点逐步收敛清晰后可选中单图按同色系继续变体生成。
 */
import { UxElement } from "../ux-element/index.js";
import { AI_IMAGE_GENERATE_SPEC } from "./ai-image-generate.data.js";
import type { AiImageGenerateProps } from "./ai-image-generate.types.js";

export const AiImageGenerate = (props: AiImageGenerateProps) => (
  <UxElement spec={AI_IMAGE_GENERATE_SPEC} {...props} />
);
