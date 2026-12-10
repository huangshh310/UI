"use client";

/**
 * Timeline 的上下文：根部件向各组合部件下发进度步与排布方向。
 */
import { createContext, useContext } from "react";
import type { TimelineOrientation } from "./timeline.types.js";

export type TimelineStepStatus = "completed" | "current" | "pending";

export interface TimelineContextValue {
  /** 当前进度步（1 起计） */
  value: number;
  orientation: TimelineOrientation;
}

export interface TimelineItemContextValue {
  step: number;
  status: TimelineStepStatus;
}

export const TimelineContext = createContext<TimelineContextValue>({
  value: 1,
  orientation: "vertical",
});

export const TimelineItemContext = createContext<TimelineItemContextValue>({
  step: 1,
  status: "pending",
});

export const useTimeline = () => useContext(TimelineContext);

export const useTimelineItem = () => useContext(TimelineItemContext);

/** 由 step 与当前进度比较得到完成状态：step < value 完成，step === value 进行中，其余待定 */
export const resolveTimelineStatus = (step: number, value: number): TimelineStepStatus => {
  if (step < value) return "completed";
  if (step === value) return "current";
  return "pending";
};
