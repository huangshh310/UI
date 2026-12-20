"use client";

import { ActivityFeedBlock } from "@matt-ui/ui";
import { useState } from "react";
import { WORKSPACE_ACTIVITY } from "./data";

export default function ActivityFeedBlockBasicDemo() {
  const [items, setItems] = useState(WORKSPACE_ACTIVITY);

  return (
    <ActivityFeedBlock
      title="通知中心与审计动态"
      description="集中追踪生产部署、安全审计与团队配置变更。"
      data={items}
      onMarkRead={(target) =>
        setItems((prev) =>
          prev.map((item) => (item.id === target.id ? { ...item, unread: false } : item)),
        )
      }
      onMarkAllRead={() => setItems((prev) => prev.map((item) => ({ ...item, unread: false })))}
    />
  );
}
