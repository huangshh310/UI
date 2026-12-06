"use client";

/**
 * IntegrationOrbit：产品标识居中、生态工具图标沿内外双轨道反向公转的集成展示区，悬停图标可连线展示数据流。
 */
import { UxElement } from "../ux-element/index.js";
import { INTEGRATION_ORBIT_SPEC } from "./integration-orbit.data.js";
import type { IntegrationOrbitProps } from "./integration-orbit.types.js";

export const IntegrationOrbit = (props: IntegrationOrbitProps) => (
  <UxElement spec={INTEGRATION_ORBIT_SPEC} {...props} />
);
