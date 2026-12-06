"use client";

/**
 * PaperPlaneSend：纸飞机发送按钮点击后飞机起飞盘旋并留下虚线轨迹，进度环化为对勾同时消息气泡滑入聊天区。
 */
import { UxElement } from "../ux-element/index.js";
import { PAPER_PLANE_SEND_SPEC } from "./paper-plane-send.data.js";
import type { PaperPlaneSendProps } from "./paper-plane-send.types.js";

export const PaperPlaneSend = (props: PaperPlaneSendProps) => (
  <UxElement spec={PAPER_PLANE_SEND_SPEC} {...props} />
);
