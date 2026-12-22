"use client";

import { SettingsBillingScreen } from "@matt-ui/ui";
import { useState } from "react";
import { APP_SHELL_SAMPLE_DATA, SETTINGS_BILLING_SAMPLE_DATA } from "./data";

export default function SettingsBillingScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <SettingsBillingScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={SETTINGS_BILLING_SAMPLE_DATA}
        onSelectSettingsSection={(sectionId) => setLastEvent(`切换设置分组：${sectionId}`)}
        onBillingCycleChange={(cycle) =>
          setLastEvent(`计费周期切换为：${cycle === "yearly" ? "按年计费" : "按月计费"}`)
        }
        onSelectPlan={(planId, cycle) => setLastEvent(`已选择套餐：${planId}（${cycle}）`)}
        onToggleAddon={(addonId, enabled) =>
          setLastEvent(`附加包 ${addonId} 已${enabled ? "启用" : "停用"}`)
        }
        onUpdateBillingAddress={(address) =>
          setLastEvent(`已更新账单地址：${address.companyName}（${address.email}）`)
        }
        onUpdatePaymentMethod={(payment) =>
          setLastEvent(`已更新默认支付方式：${payment.brand} 尾号 ${payment.last4}`)
        }
        onDownloadInvoice={(invoiceId) => setLastEvent(`开始下载历史发票：${invoiceId}`)}
        onCancelSubscription={() => setLastEvent("已确认取消当前订阅，本周期末生效")}
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
