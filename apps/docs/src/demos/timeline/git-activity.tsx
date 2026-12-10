"use client";

/**
 * 示例：仓库活动流，每个节点用不同的自定义图标，进行中步骤以旋转 spinner 呈现。
 */
import {
  Timeline,
  TimelineContent,
  TimelineDescription,
  TimelineIndicator,
  TimelineItem,
  TimelineSeparator,
  TimelineTitle,
} from "@matt-ui/ui";
import { GitBranch, GitMerge, GitPullRequest, Loader2, Tag } from "lucide-react";

const EVENTS = [
  {
    icon: GitBranch,
    tone: "text-success",
    title: "创建分支 release/v2.4",
    detail: "mattverse 基于 main 拉出新分支",
    time: "3 天前",
  },
  {
    icon: GitPullRequest,
    tone: "text-info",
    title: "合并 PR #486：深色主题对比度修复",
    detail: "12 个文件变更 · 2 位评审通过",
    time: "昨天 22:10",
  },
  {
    icon: Tag,
    tone: "text-warning",
    title: "发布 v2.4.0-rc.1",
    detail: "CI 构建通过 · 产物已上传 CDN",
    time: "5 小时前",
  },
  {
    icon: Loader2,
    tone: "text-primary",
    title: "金丝雀部署进行中",
    detail: "灰度 10% 流量 · 指标观察中",
    time: "刚刚",
    spinning: true,
  },
  {
    icon: GitMerge,
    tone: "text-muted-foreground",
    title: "合回 main 并全量发布",
    detail: "等待灰度数据达标",
    time: "待执行",
  },
];

export default function TimelineGitActivityDemo() {
  return (
    <div className="w-full max-w-md">
      <Timeline value={4}>
        {EVENTS.map((event, index) => (
          <TimelineItem key={event.title} step={index + 1}>
            <TimelineIndicator>
              <event.icon
                aria-hidden="true"
                className={`size-3.5 ${event.tone} ${
                  event.spinning ? "animate-spin motion-reduce:animate-none" : ""
                }`}
              />
            </TimelineIndicator>
            <TimelineSeparator />
            <TimelineContent>
              <TimelineTitle>{event.title}</TimelineTitle>
              <TimelineDescription>
                {event.detail} · {event.time}
              </TimelineDescription>
            </TimelineContent>
          </TimelineItem>
        ))}
      </Timeline>
    </div>
  );
}
