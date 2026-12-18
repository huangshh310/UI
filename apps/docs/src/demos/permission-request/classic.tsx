"use client";

import { Gemini } from "@lobehub/icons";
import { PermissionRequest, type PermissionPreviewItem } from "@matt-ui/ui";
import { CreditCard, Receipt } from "lucide-react";

const REFUND_ITEMS: PermissionPreviewItem[] = [
  {
    id: "p1",
    label: "订单 #INV-4812 原路退款",
    meta: "$240.00",
    icon: <Receipt className="size-3.5" />,
  },
  {
    id: "p2",
    label: "同步更新订阅账单状态",
    meta: "已退款",
    icon: <CreditCard className="size-3.5" />,
  },
];

export function PermissionRequestClassicDemo() {
  return (
    <div className="mx-auto flex w-full justify-center">
      <PermissionRequest
        surface="classic"
        agent={{ name: "Billing Agent", avatar: <Gemini.Color size={18} /> }}
        action="执行退款 $240"
        target="Stripe · live mode"
        toolIcon={<CreditCard className="size-3" />}
        risk="destructive"
        reason="工单 #4812 确认发生重复扣款，需原路退回重复收取的 240 美元。"
        previewTitle="将执行的财务变更"
        preview={REFUND_ITEMS}
      />
    </div>
  );
}
