/**
 * AgentsRoadmapScreen 展示站示例共用数据。
 */
import type { AgentsRoadmapScreenData } from "@matt-ui/screens";

export { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export const AGENTS_ROADMAP_SAMPLE_DATA: AgentsRoadmapScreenData = {
  title: "多智能体未来三周研发路线图",
  subtitle: "逐日追踪各智能体交付窗口、逾期告警、人工审批节点与上游依赖",
  horizonLabel: "5/4 - 5/17（两周窗口）",
  days: [
    { date: "2026-05-04", label: "5/4", weekday: "周一", weekLabel: "第 19 周", isToday: true },
    { date: "2026-05-05", label: "5/5", weekday: "周二", weekLabel: "第 19 周" },
    { date: "2026-05-06", label: "5/6", weekday: "周三", weekLabel: "第 19 周" },
    { date: "2026-05-07", label: "5/7", weekday: "周四", weekLabel: "第 19 周" },
    { date: "2026-05-08", label: "5/8", weekday: "周五", weekLabel: "第 19 周" },
    { date: "2026-05-09", label: "5/9", weekday: "周六", weekLabel: "第 19 周", isWeekend: true },
    { date: "2026-05-10", label: "5/10", weekday: "周日", weekLabel: "第 19 周", isWeekend: true },
    { date: "2026-05-11", label: "5/11", weekday: "周一", weekLabel: "第 20 周" },
    { date: "2026-05-12", label: "5/12", weekday: "周二", weekLabel: "第 20 周" },
    { date: "2026-05-13", label: "5/13", weekday: "周三", weekLabel: "第 20 周" },
    { date: "2026-05-14", label: "5/14", weekday: "周四", weekLabel: "第 20 周" },
    { date: "2026-05-15", label: "5/15", weekday: "周五", weekLabel: "第 20 周" },
    { date: "2026-05-16", label: "5/16", weekday: "周六", weekLabel: "第 20 周", isWeekend: true },
    { date: "2026-05-17", label: "5/17", weekday: "周日", weekLabel: "第 20 周", isWeekend: true },
  ],
  agents: [
    { id: "agent-release", name: "发布护航智能体", role: "灰度与变更", initials: "FB" },
    { id: "agent-search", name: "检索优化智能体", role: "索引与召回", initials: "JS" },
    { id: "agent-qa", name: "回归质检智能体", role: "自动化验证", initials: "QA" },
    { id: "agent-sec", name: "安全审计智能体", role: "权限合规", initials: "AQ" },
  ],
  tasks: [
    {
      id: "rm-search-shard",
      title: "向量索引热分片扩容与基准回归",
      agentId: "agent-search",
      status: "on_track",
      startDayIndex: 0,
      durationDays: 4,
      milestoneLabel: "5/7 压测达标",
      progressPercent: 72,
      summary: "将检索集群从 12 分片在线扩容至 18 分片，并验证晚高峰 P99 延迟低于 90ms。",
      deliverables: ["18 分片拓扑配置", "P99 尾延迟对比报告", "自动扩缩容阈值基线"],
    },
    {
      id: "rm-canary-25",
      title: "生产网关灰度权重由 5% 升至 25%",
      agentId: "agent-release",
      status: "awaiting_approval",
      startDayIndex: 1,
      durationDays: 3,
      milestoneLabel: "5/7 灰度放量",
      progressPercent: 45,
      dependencyLabel: "需值班负责人批准生产路由权重变更单",
      summary: "前序 5% 灰度 24 小时错误率为 0.03%，等待人工确认后自动分三批放量。",
      deliverables: ["路由权重变更单", "一键回滚预案验证记录"],
      canUnblock: true,
    },
    {
      id: "rm-disaster-drill",
      title: "跨区故障切换演练脚本修复",
      agentId: "agent-qa",
      status: "delayed",
      startDayIndex: 2,
      durationDays: 4,
      milestoneLabel: "5/8 演练验收",
      overdueDays: 2,
      progressPercent: 30,
      dependencyLabel: "备用区模拟流量注入镜像拉取超时，进度滞后 2 天",
      summary: "补齐华南备用集群读只写隔离校验，确保 90 秒内完成无损切换。",
      deliverables: ["跨区切换演练脚本", "RTO/RPO 实测记录"],
      canUnblock: true,
      unblockActionLabel: "切换主区镜像并解除延期",
    },
    {
      id: "rm-audit-mask",
      title: "租户审计日志字段脱敏策略上线",
      agentId: "agent-sec",
      status: "blocked",
      startDayIndex: 5,
      durationDays: 5,
      milestoneLabel: "5/13 合规上线",
      progressPercent: 15,
      dependencyLabel: "等待「向量索引热分片扩容」合并最新日志结构定义",
      summary: "在日志落盘管道启用统一字段脱敏规则并补充敏感字段回归用例。",
      deliverables: ["脱敏规则集 v3", "审计检索合规报告"],
      canUnblock: true,
    },
    {
      id: "rm-release-ga",
      title: "v2.18 全量发布与观察期巡检",
      agentId: "agent-release",
      status: "on_track",
      startDayIndex: 7,
      durationDays: 5,
      milestoneLabel: "5/15 全量收口",
      progressPercent: 20,
      summary: "完成灰度全量切换、清理旧版本镜像并输出 48 小时稳定性复盘报告。",
      deliverables: ["全量发布通告", "48 小时 SLO 巡检报告"],
    },
  ],
};

export interface RawTeamMilestonePlan {
  planName: string;
  calendar: { date: string; short: string; dow: string; week: string; today?: boolean }[];
  workers: { uid: string; label: string; team: string }[];
  workItems: {
    id: string;
    title: string;
    workerUid: string;
    state: "on_track" | "awaiting_approval" | "blocked";
    offset: number;
    days: number;
    targetDate: string;
    blocker?: string;
  }[];
}

export const RAW_TEAM_MILESTONE_PLAN: RawTeamMilestonePlan = {
  planName: "数据平台智能体双周交付图",
  calendar: [
    { date: "2026-05-18", short: "5/18", dow: "周一", week: "第 21 周", today: true },
    { date: "2026-05-19", short: "5/19", dow: "周二", week: "第 21 周" },
    { date: "2026-05-20", short: "5/20", dow: "周三", week: "第 21 周" },
    { date: "2026-05-21", short: "5/21", dow: "周四", week: "第 21 周" },
    { date: "2026-05-22", short: "5/22", dow: "周五", week: "第 21 周" },
  ],
  workers: [
    { uid: "w-etl", label: "管道编排智能体", team: "数据同步" },
    { uid: "w-gov", label: "指标治理智能体", team: "质量稽核" },
  ],
  workItems: [
    {
      id: "wp-1",
      title: "日终宽表增量回填验证",
      workerUid: "w-etl",
      state: "on_track",
      offset: 0,
      days: 3,
      targetDate: "5/20 上线",
    },
    {
      id: "wp-2",
      title: "核心口径异常告警阈值审批",
      workerUid: "w-gov",
      state: "awaiting_approval",
      offset: 2,
      days: 3,
      targetDate: "5/22 生效",
      blocker: "等待数据负责人确认敏感度阈值",
    },
  ],
};
