"use client";

import { AutonomyDial, type AgentAction, type AutonomyLevel } from "@matt-ui/motion";
import { GoogleDriveLogo } from "@phosphor-icons/react";
import { BookOpen } from "lucide-react";
import { useState } from "react";
import { GmailLogo, HubSpotLogo, StripeLogo } from "../agent-mailroom/logos";

const SALES_ACTIONS: AgentAction[] = [
  {
    id: "read",
    label: "读取文件与文档",
    risk: "safe",
    icon: <BookOpen className="size-4 text-foreground" />,
  },
  {
    id: "draft",
    label: "起草跟进邮件",
    risk: "safe",
    icon: <GmailLogo />,
  },
  {
    id: "crm",
    label: "更新 CRM 客户记录",
    risk: "risky",
    icon: <HubSpotLogo />,
  },
  {
    id: "send",
    label: "发送客户邮件",
    risk: "risky",
    icon: <GmailLogo />,
  },
  {
    id: "delete",
    label: "删除云盘文件",
    risk: "destructive",
    icon: <GoogleDriveLogo weight="duotone" className="size-4 text-success" />,
  },
  {
    id: "spend",
    label: "发起付款",
    risk: "destructive",
    icon: <StripeLogo />,
  },
];

export function AutonomyDialBasic() {
  const [level, setLevel] = useState<AutonomyLevel>(1);
  const [pinned, setPinned] = useState<string[]>(["spend"]);

  return (
    <div className="flex w-full justify-center py-2">
      <AutonomyDial
        title="销售助手"
        subtitle="可在不询问的情况下执行的操作"
        actions={SALES_ACTIONS}
        level={level}
        onLevelChange={setLevel}
        pinned={pinned}
        onPinnedChange={setPinned}
      />
    </div>
  );
}
