"use client";

/**
 * AuroraMesh：五层极光色块随指针缓慢漂移并带颗粒质感，切换色板时背景色彩柔和渐融过渡。
 */
import { UxElement } from "../ux-element/index.js";
import { AURORA_MESH_SPEC } from "./aurora-mesh.data.js";
import type { AuroraMeshProps } from "./aurora-mesh.types.js";

export const AuroraMesh = (props: AuroraMeshProps) => (
  <UxElement spec={AURORA_MESH_SPEC} {...props} />
);
