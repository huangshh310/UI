/**
 * Timeline 示例数据。Timeline 是组合式展示原语，步骤内容由使用者提供。
 */
import { GitBranch, GitMerge, GitPullRequest, Loader2, Tag } from "lucide-react";

export const STAGES = [
  { title: "已下单", time: "12-08 09:41", note: "订单 #47218 · 微信支付成功" },
  { title: "仓库拣货", time: "12-08 14:02", note: "华东 2 号仓 · 3 件商品" },
  { title: "干线运输", time: "12-09 06:15", note: "沪杭干线 · 预计 4 小时" },
  { title: "派送中", time: "", note: "骑手已接单" },
  { title: "已签收", time: "", note: "" },
];

export const EVENTS = [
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

export const MILESTONES = [
  { version: "v1.0", title: "首个公开版本", date: "2025-03" },
  { version: "v1.5", title: "深色模式", date: "2025-07" },
  { version: "v2.0", title: "全新设计令牌", date: "2025-11" },
  { version: "v2.4", title: "无障碍审计", date: "2026-12" },
  { version: "v3.0", title: "跨框架内核", date: "规划中" },
];
