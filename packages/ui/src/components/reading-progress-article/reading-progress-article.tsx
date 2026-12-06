"use client";

/**
 * ReadingProgressArticle：文章阅读进度卡片随滚动同步填充顶部细线与右侧圆环并倒数剩余时间，目录标签跟随切换且触底打勾。
 */
import { UxElement } from "../ux-element/index.js";
import { READING_PROGRESS_ARTICLE_SPEC } from "./reading-progress-article.data.js";
import type { ReadingProgressArticleProps } from "./reading-progress-article.types.js";

export const ReadingProgressArticle = (props: ReadingProgressArticleProps) => (
  <UxElement spec={READING_PROGRESS_ARTICLE_SPEC} {...props} />
);
