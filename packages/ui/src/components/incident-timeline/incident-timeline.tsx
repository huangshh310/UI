"use client";

/**
 * IncidentTimeline：叠加错误率曲线的故障复盘时间轴，可缩放拉伸聚合事件簇并结合底部缩略图预览单条事件详情。
 */
import { UxElement } from "../ux-element/index.js";
import { INCIDENT_TIMELINE_SPEC } from "./incident-timeline.data.js";
import type { IncidentTimelineProps } from "./incident-timeline.types.js";

export const IncidentTimeline = (props: IncidentTimelineProps) => (
  <UxElement spec={INCIDENT_TIMELINE_SPEC} {...props} />
);
