"use client";

import { SettingsSecurityScreen } from "@matt-ui/ui";
import { useState } from "react";
import { APP_SHELL_SAMPLE_DATA, SETTINGS_SECURITY_SAMPLE_DATA } from "./data";

export default function SettingsSecurityScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <SettingsSecurityScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={SETTINGS_SECURITY_SAMPLE_DATA}
        onSelectSettingsSection={(sectionId) => setLastEvent(`切换设置分组：${sectionId}`)}
        onAddDomain={(domain) => setLastEvent(`已添加待验证域名：${domain}`)}
        onVerifyDomain={(domainId) => setLastEvent(`已触发域名校验：${domainId}`)}
        onRemoveDomain={(domainId) => setLastEvent(`已移除域名：${domainId}`)}
        onTogglePolicy={(policyId, enabled) =>
          setLastEvent(`登录策略 ${policyId} 已${enabled ? "启用" : "关闭"}`)
        }
        onAddIpRule={(payload) =>
          setLastEvent(
            `已新增 IP 白名单：${payload.cidr}${payload.label ? `（${payload.label}）` : ""}`,
          )
        }
        onRemoveIpRule={(ruleId) => setLastEvent(`已移除 IP 白名单规则：${ruleId}`)}
        onSignOutAll={() => setLastEvent("已执行强制全部成员退出登录")}
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
