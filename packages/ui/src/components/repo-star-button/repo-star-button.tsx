"use client";

/**
 * RepoStarButton：开源标星按钮入场时绘制年度趋势线，点击标星后五角星旋转填色且计数滚增，并在曲线末端弹出气泡。
 */
import { UxElement } from "../ux-element/index.js";
import { REPO_STAR_BUTTON_SPEC } from "./repo-star-button.data.js";
import type { RepoStarButtonProps } from "./repo-star-button.types.js";

export const RepoStarButton = (props: RepoStarButtonProps) => (
  <UxElement spec={REPO_STAR_BUTTON_SPEC} {...props} />
);
