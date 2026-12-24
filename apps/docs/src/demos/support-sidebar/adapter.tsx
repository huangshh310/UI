"use client";

import { SupportSidebar, type SupportSidebarData } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import { useState } from "react";

interface HelpdeskQueuePayload {
  deskName: string;
  unreadInbox: number;
  aiDraftCount: number;
  slaOnTime: number;
  slaRisk: number;
  slaBreach: number;
  leadName: string;
}

const RAW_DESK: HelpdeskQueuePayload = {
  deskName: "企业技术支持",
  unreadInbox: 9,
  aiDraftCount: 4,
  slaOnTime: 36,
  slaRisk: 2,
  slaBreach: 1,
  leadName: "陆星遥",
};

const adaptHelpdesk = (src: HelpdeskQueuePayload): SupportSidebarData => ({
  workspace: { name: src.deskName },
  nav: [
    { id: "inbox", label: "优先工单", icon: "inbox", badge: src.unreadInbox },
    { id: "drafts", label: "智能体草稿", agent: true, busy: true, meta: src.aiDraftCount },
  ],
  groups: [
    {
      id: "channels",
      label: "接入渠道",
      items: [
        { id: "ch-mail", label: "工单邮箱", tile: "mail", dot: true },
        { id: "ch-phone", label: "热线语音", tile: "phone", meta: 2 },
      ],
    },
  ],
  sla: {
    label: "首次响应",
    value: "中位 3 分钟",
    onTime: src.slaOnTime,
    atRisk: src.slaRisk,
    breached: src.slaBreach,
  },
  user: { name: src.leadName, detail: "值班主管" },
});

export default function SupportSidebarAdapterDemo() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="mx-auto flex w-full max-w-[780px] flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={() => setCollapsed((v) => !v)}>
          {collapsed ? "外部控制：展开侧边栏" : "外部控制：收起为窄轨"}
        </Button>
      </div>
      <div className="flex h-[560px] justify-center rounded-2xl border border-border/70 bg-secondary/45 p-3">
        <SupportSidebar
          data={RAW_DESK}
          adapter={adaptHelpdesk}
          collapsed={collapsed}
          onCollapsedChange={setCollapsed}
          onSearch={() => {}}
          label="客服收件箱侧边栏（Adapter 示例）"
        />
      </div>
    </div>
  );
}
