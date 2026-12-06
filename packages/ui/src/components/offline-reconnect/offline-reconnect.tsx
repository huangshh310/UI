"use client";

/**
 * OfflineReconnect：断网时滑出搜索横幅并将消息暂存为虚线队列气泡，重新联网后横幅转绿并按序自动补发消息。
 */
import { UxElement } from "../ux-element/index.js";
import { OFFLINE_RECONNECT_SPEC } from "./offline-reconnect.data.js";
import type { OfflineReconnectProps } from "./offline-reconnect.types.js";

export const OfflineReconnect = (props: OfflineReconnectProps) => (
  <UxElement spec={OFFLINE_RECONNECT_SPEC} {...props} />
);
