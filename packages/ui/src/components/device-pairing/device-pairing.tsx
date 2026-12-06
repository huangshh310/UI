"use client";

/**
 * DevicePairing：持续旋转扫描并伴随中心波纹扩散的设备配对雷达，光束扫过即闪现周边设备且点击可连线配对。
 */
import { UxElement } from "../ux-element/index.js";
import { DEVICE_PAIRING_SPEC } from "./device-pairing.data.js";
import type { DevicePairingProps } from "./device-pairing.types.js";

export const DevicePairing = (props: DevicePairingProps) => (
  <UxElement spec={DEVICE_PAIRING_SPEC} {...props} />
);
