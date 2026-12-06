"use client";

/**
 * WordCloud：按月份重排的评价词云图，切换月份时保留词条平滑缩放移位，悬停词条或图例可单独隔离该分组。
 */
import { UxElement } from "../ux-element/index.js";
import { WORD_CLOUD_SPEC } from "./word-cloud.data.js";
import type { WordCloudProps } from "./word-cloud.types.js";

export const WordCloud = (props: WordCloudProps) => <UxElement spec={WORD_CLOUD_SPEC} {...props} />;
