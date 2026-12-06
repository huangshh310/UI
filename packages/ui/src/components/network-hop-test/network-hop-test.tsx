"use client";

/**
 * NetworkHopTest：逐跳排查设备至源站的网络诊断面板，探测停在故障节点后可通过重路由切换备用路径恢复连通。
 */
import { UxElement } from "../ux-element/index.js";
import { NETWORK_HOP_TEST_SPEC } from "./network-hop-test.data.js";
import type { NetworkHopTestProps } from "./network-hop-test.types.js";

export const NetworkHopTest = (props: NetworkHopTestProps) => (
  <UxElement spec={NETWORK_HOP_TEST_SPEC} {...props} />
);
