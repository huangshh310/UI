"use client";

/**
 * QueueDispenser：柜台叫号队列控制台，取号后自动加长前方等待队列，点击叫号则翻转放大当前号码并同步缩短队列。
 */
import { UxElement } from "../ux-element/index.js";
import { QUEUE_DISPENSER_SPEC } from "./queue-dispenser.data.js";
import type { QueueDispenserProps } from "./queue-dispenser.types.js";

export const QueueDispenser = (props: QueueDispenserProps) => (
  <UxElement spec={QUEUE_DISPENSER_SPEC} {...props} />
);
