"use client";

/**
 * CapacityDispatcher：按成员剩余容量分配待办任务的工作负载调度器，点击成员即刻派单并刷新占用进度条。
 */
import { UxElement } from "../ux-element/index.js";
import { CAPACITY_DISPATCHER_SPEC } from "./capacity-dispatcher.data.js";
import type { CapacityDispatcherProps } from "./capacity-dispatcher.types.js";

export const CapacityDispatcher = (props: CapacityDispatcherProps) => (
  <UxElement spec={CAPACITY_DISPATCHER_SPEC} {...props} />
);
