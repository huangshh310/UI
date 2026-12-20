"use client";

import { HoldToConfirm } from "@matt-ui/motion";

export default function HoldToConfirmBasicDemo() {
  return <HoldToConfirm labels={{ hold: "长按部署至生产节点", confirmed: "已下发生产部署" }} />;
}
