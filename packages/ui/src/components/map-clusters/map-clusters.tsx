"use client";

/**
 * MapClusters：地图聚合点随缩放层级动态拆分与聚拢，拖拽平移地图或点击聚合圆圈可逐级下钻查看单店评分。
 */
import { UxElement } from "../ux-element/index.js";
import { MAP_CLUSTERS_SPEC } from "./map-clusters.data.js";
import type { MapClustersProps } from "./map-clusters.types.js";

export const MapClusters = (props: MapClustersProps) => (
  <UxElement spec={MAP_CLUSTERS_SPEC} {...props} />
);
