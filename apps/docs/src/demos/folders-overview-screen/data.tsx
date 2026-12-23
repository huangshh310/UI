import type { FoldersOverviewScreenData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export const FOLDERS_OVERVIEW_SHELL_DATA = APP_SHELL_SAMPLE_DATA;

export const FOLDERS_OVERVIEW_SAMPLE_DATA: FoldersOverviewScreenData = {
  title: "文件夹总览",
  subtitle: "集中管理团队项目目录、共享交付文档与可复用文件模板。",
  folders: [
    {
      id: "fld-q4-growth",
      name: "Q4 增长实验计划",
      description: "包含新客留存归因报告、渠道预算拆分与月度复盘材料。",
      tone: "primary",
      fileCount: 24,
      updatedAt: "15 分钟前",
      updatedOrder: 60,
      shared: true,
      recent: true,
      pinned: true,
      collaborators: [
        { id: "m1", name: "林澈", initials: "LC" },
        { id: "m2", name: "周砚", initials: "ZY" },
        { id: "m3", name: "沈舟", initials: "SZ" },
        { id: "m4", name: "顾遥", initials: "GY" },
      ],
    },
    {
      id: "fld-design-system",
      name: "设计变量与组件规范",
      description: "明暗主题色板对比度核验记录、字号刻度与交互准则。",
      tone: "signal",
      fileCount: 38,
      updatedAt: "2 小时前",
      updatedOrder: 50,
      shared: true,
      recent: true,
      collaborators: [
        { id: "m1", name: "林澈", initials: "LC" },
        { id: "m5", name: "许诺", initials: "XN" },
      ],
    },
    {
      id: "fld-api-specs",
      name: "核心接口演进文档",
      description: "网关鉴权协议、幂等键约束与版本弃用时间表。",
      tone: "info",
      fileCount: 51,
      updatedAt: "昨天 18:10",
      updatedOrder: 40,
      recent: true,
      collaborators: [{ id: "m2", name: "周砚", initials: "ZY" }],
    },
    {
      id: "fld-launch-checklists",
      name: "版本发布核对清单",
      description: "灰度放量步骤、监控阈值校验与应急回滚演练记录。",
      tone: "success",
      fileCount: 16,
      updatedAt: "3 天前",
      updatedOrder: 30,
      shared: true,
      collaborators: [
        { id: "m3", name: "沈舟", initials: "SZ" },
        { id: "m4", name: "顾遥", initials: "GY" },
      ],
    },
    {
      id: "fld-vendor-audit",
      name: "季度安全与合规审计",
      description: "外部回调白名单复核表与访问日志抽检报告。",
      tone: "warning",
      fileCount: 12,
      updatedAt: "5 天前",
      updatedOrder: 20,
      collaborators: [{ id: "m5", name: "许诺", initials: "XN" }],
    },
    {
      id: "fld-2025-archive",
      name: "2025 年度结项归档",
      description: "已冻结的历史季度复盘报告与旧版原型文件。",
      tone: "neutral",
      fileCount: 64,
      updatedAt: "2026-01-12",
      updatedOrder: 10,
      archived: true,
      collaborators: [{ id: "m1", name: "林澈", initials: "LC" }],
    },
  ],
  templates: [
    {
      id: "tpl-prd",
      title: "产品需求评审套件",
      description: "预置背景目标、接口约束、验收清单与风险矩阵 4 份结构化文档。",
      category: "产品研发",
      tone: "primary",
      fileCount: 4,
    },
    {
      id: "tpl-retro",
      title: "季度复盘与指标包",
      description: "包含核心指标对照表、实验结论纪要与下季度行动项模板。",
      category: "数据分析",
      tone: "success",
      fileCount: 3,
    },
    {
      id: "tpl-release",
      title: "上线变更与回滚手册",
      description: "提供发布窗口排期、监控观察项与值守联系人标准模板。",
      category: "运维交付",
      tone: "info",
      fileCount: 5,
    },
  ],
};

export interface RawDirectorySnapshot {
  spaceTitle: string;
  buckets: {
    code: string;
    label: string;
    note: string;
    docs: number;
    modified: string;
    isShared?: boolean;
    isArchived?: boolean;
  }[];
  blueprints: {
    code: string;
    name: string;
    tag: string;
    files: number;
  }[];
}

export const RAW_DIRECTORY_SNAPSHOT: RawDirectorySnapshot = {
  spaceTitle: "Atlas 工程资料库",
  buckets: [
    {
      code: "dir-infra",
      label: "集群运维基线",
      note: "节点扩缩容预案与故障排查手册",
      docs: 29,
      modified: "今天 10:20",
      isShared: true,
    },
    {
      code: "dir-qa",
      label: "端到端回归用例",
      note: "关键路径自动化脚本与验收报告",
      docs: 19,
      modified: "昨天",
    },
    {
      code: "dir-legacy",
      label: "旧版迁移记录",
      note: "已归档的历史架构变更文档",
      docs: 11,
      modified: "上月",
      isArchived: true,
    },
  ],
  blueprints: [
    { code: "bp-incident", name: "故障复盘目录", tag: "稳定性", files: 3 },
    { code: "bp-rfc", name: "技术方案评审目录", tag: "架构", files: 4 },
  ],
};
