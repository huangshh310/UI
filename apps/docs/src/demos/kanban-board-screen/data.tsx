/**
 * KanbanBoardScreen 展示站示例共用数据。
 */
import type { KanbanBoardData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const KANBAN_BOARD_SAMPLE_DATA: KanbanBoardData = {
  title: "产品研发迭代看板",
  subtitle: "Sprint 24 跨团队交付进度与优先级分诊",
  columns: [
    { id: "backlog", title: "待处理", tone: "neutral" },
    { id: "in-progress", title: "进行中", tone: "primary" },
    { id: "review", title: "待评审", tone: "warning" },
    { id: "done", title: "已完成", tone: "success" },
  ],
  issues: [
    {
      id: "kb-1",
      key: "ENG-201",
      title: "补齐结算对账死信队列补偿脚本",
      description: "当对账回调连续超时 5 次后自动转入人工复核队列并发送值班告警。",
      columnId: "backlog",
      priority: "urgent",
      assignee: "陈岚",
      dueDate: "2026-08-14",
      tags: ["结算", "稳定性"],
    },
    {
      id: "kb-2",
      key: "ENG-202",
      title: "优化多表头冻结滚动帧率",
      description: "移除滚动事件中的同步布局读取，保证 500 行数据下平滑滚动。",
      columnId: "in-progress",
      priority: "high",
      assignee: "林澈",
      dueDate: "2026-08-16",
      tags: ["性能", "表格"],
    },
    {
      id: "kb-3",
      key: "ENG-203",
      title: "支持批量导入客户字段映射校验",
      description: "在上传阶段预检必填列与枚举值，返回行级定位提示。",
      columnId: "in-progress",
      priority: "medium",
      assignee: "沈知行",
      dueDate: "2026-08-19",
      tags: ["导入导出"],
    },
    {
      id: "kb-4",
      key: "ENG-204",
      title: "复核暗色模式焦点环对比度",
      description: "逐项核验表单输入框与操作按钮在深浅主题下的对比度阈值。",
      columnId: "review",
      priority: "high",
      assignee: "周砚",
      dueDate: "2026-08-15",
      tags: ["无障碍", "设计系统"],
    },
    {
      id: "kb-5",
      key: "ENG-205",
      title: "补充发布流水线回滚演练记录",
      description: "整理最近三次预发回滚耗时与自动检查清单。",
      columnId: "done",
      priority: "low",
      assignee: "林澈",
      dueDate: "2026-08-11",
      tags: ["工程效能"],
    },
    {
      id: "kb-6",
      key: "ENG-206",
      title: "清理历史导出临时文件定时任务",
      description: "每天凌晨清理超过 7 天的离线归档包，释放对象存储配额。",
      columnId: "backlog",
      priority: "medium",
      assignee: "陈岚",
      dueDate: "2026-08-21",
      tags: ["运维"],
    },
  ],
};

export interface RawSprintFeed {
  sprintTitle: string;
  lanes: { code: string; name: string }[];
  tickets: {
    uid: string;
    ref: string;
    summary: string;
    lane: string;
    sev: "urgent" | "high" | "medium" | "low";
    owner: string;
    deadline: string;
  }[];
}

export const RAW_SPRINT_FEED: RawSprintFeed = {
  sprintTitle: "平台运维双周排期",
  lanes: [
    { code: "queued", name: "待排期" },
    { code: "active", name: "执行中" },
    { code: "verified", name: "已验收" },
  ],
  tickets: [
    {
      uid: "ops-1",
      ref: "OPS-41",
      summary: "切换华南节点只读副本路由权重",
      lane: "active",
      sev: "urgent",
      owner: "周砚",
      deadline: "2026-08-14",
    },
    {
      uid: "ops-2",
      ref: "OPS-42",
      summary: "刷新证书自动续签巡检脚本",
      lane: "queued",
      sev: "high",
      owner: "陈岚",
      deadline: "2026-08-17",
    },
    {
      uid: "ops-3",
      ref: "OPS-43",
      summary: "归档上季度慢查询基线报告",
      lane: "verified",
      sev: "low",
      owner: "沈知行",
      deadline: "2026-08-10",
    },
  ],
};
