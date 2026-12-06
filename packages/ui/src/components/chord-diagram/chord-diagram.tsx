"use client";

/**
 * ChordDiagram：展示团队间消息流向的弦图，切换月份时圆弧与丝带连续伸缩，悬停单组只留关联连线。
 */
import { UxElement } from "../ux-element/index.js";
import { CHORD_DIAGRAM_SPEC } from "./chord-diagram.data.js";
import type { ChordDiagramProps } from "./chord-diagram.types.js";

export const ChordDiagram = (props: ChordDiagramProps) => (
  <UxElement spec={CHORD_DIAGRAM_SPEC} {...props} />
);
