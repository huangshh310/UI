"use client";

/**
 * ResourceAllocation：团队算力配额分配器让三组共享总核心上限，修改任一数值时上方分配条实时重分并动态限制可调上限。
 */
import { UxElement } from "../ux-element/index.js";
import { RESOURCE_ALLOCATION_SPEC } from "./resource-allocation.data.js";
import type { ResourceAllocationProps } from "./resource-allocation.types.js";

export const ResourceAllocation = (props: ResourceAllocationProps) => (
  <UxElement spec={RESOURCE_ALLOCATION_SPEC} {...props} />
);
