"use client";

/**
 * TagInput：回车即可将输入文本转为彩色标签并支持点击推荐词填充，空框连按退格键可高亮并删去末项。
 */
import { UxElement } from "../ux-element/index.js";
import { TAG_INPUT_SPEC } from "./tag-input.data.js";
import type { TagInputProps } from "./tag-input.types.js";

export const TagInput = (props: TagInputProps) => <UxElement spec={TAG_INPUT_SPEC} {...props} />;
