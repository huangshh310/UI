"use client";

import { ActivityFeedBlock } from "@matt-ui/ui";
import { SECURITY_EVENTS } from "./data";

export default function ActivityFeedBlockSecurityDemo() {
  return (
    <ActivityFeedBlock
      data={SECURITY_EVENTS}
      title="安全合规审计流"
      description="聚焦身份证书轮换、依赖锁校验与发布门禁日志。"
      defaultTab="security"
      variant="list"
      compact
    />
  );
}
