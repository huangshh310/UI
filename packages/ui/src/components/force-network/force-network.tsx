"use client";

/**
 * ForceNetwork：弹性关系网络图以弹簧连线关联各圈层好友，支持拖拽甩动并点击节点聚焦其直连关系。
 */
import { UxElement } from "../ux-element/index.js";
import { FORCE_NETWORK_SPEC } from "./force-network.data.js";
import type { ForceNetworkProps } from "./force-network.types.js";

export const ForceNetwork = (props: ForceNetworkProps) => (
  <UxElement spec={FORCE_NETWORK_SPEC} {...props} />
);
