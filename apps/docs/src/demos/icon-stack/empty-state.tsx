/**
 * 示例：把 IconStack 作为插画槽放进 EmptyState，构成首次使用引导空态。
 */
"use client";

import { Button, EmptyState, IconStack } from "@matt-ui/ui";
import { Database, Inbox, UserPlus } from "lucide-react";

export default function IconStackEmptyStateDemo() {
  return (
    <div className="w-full max-w-md">
      <EmptyState
        illustration={
          <IconStack aria-hidden="true" tone="primary" className="h-24 w-22">
            <Inbox className="size-5 text-primary" />
          </IconStack>
        }
        title="工作区已就绪"
        description="邀请成员或连接数据源，开始填充这个视图。"
        action={
          <div className="flex items-center gap-2">
            <Button size="sm" variant="signal">
              <UserPlus />
              邀请团队
            </Button>
            <Button size="sm" variant="outline">
              <Database />
              连接数据源
            </Button>
          </div>
        }
      />
    </div>
  );
}
