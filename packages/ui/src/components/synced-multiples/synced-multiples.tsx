"use client";

/**
 * SyncedMultiples：四组共享三十天时间轴的小型多图看板，移动指针触发全局同步竖线与数值比对，支持同期对比。
 */
import { UxElement } from "../ux-element/index.js";
import { SYNCED_MULTIPLES_SPEC } from "./synced-multiples.data.js";
import type { SyncedMultiplesProps } from "./synced-multiples.types.js";

export const SyncedMultiples = (props: SyncedMultiplesProps) => (
  <UxElement spec={SYNCED_MULTIPLES_SPEC} {...props} />
);
