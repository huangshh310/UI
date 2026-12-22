/** 跨框架交互元素 slug 到分片编号映射（自动生成，请勿手工修改）。 */
import { UX_SLUG_SHARD_A } from "./shard-map-a.js";
import { UX_SLUG_SHARD_B } from "./shard-map-b.js";

export const UX_SLUG_SHARD: Readonly<Record<string, number>> = {
  ...UX_SLUG_SHARD_A,
  ...UX_SLUG_SHARD_B,
};
