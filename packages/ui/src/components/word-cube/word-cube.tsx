"use client";

/**
 * WordCube：将核心词汇置于 3D 立方体正面的滚动展示块，每次切换向下翻转露出下一面且伴随明暗光影变化。
 */
import { UxElement } from "../ux-element/index.js";
import { WORD_CUBE_SPEC } from "./word-cube.data.js";
import type { WordCubeProps } from "./word-cube.types.js";

export const WordCube = (props: WordCubeProps) => <UxElement spec={WORD_CUBE_SPEC} {...props} />;
