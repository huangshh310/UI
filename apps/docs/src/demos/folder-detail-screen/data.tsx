import type { FolderDetailScreenData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export const FOLDER_DETAIL_SHELL_DATA = APP_SHELL_SAMPLE_DATA;

export const FOLDER_DETAIL_SAMPLE_DATA: FolderDetailScreenData = {
  folderName: "Q4 增长实验计划",
  description: "汇总第四季度新客引导实验复盘、渠道投放预算模型、评审幻灯片与数据查询脚本。",
  breadcrumbs: [
    { id: "root", label: "全部文件夹" },
    { id: "growth", label: "增长协作组" },
    { id: "q4-growth", label: "Q4 增长实验计划" },
  ],
  files: [
    {
      id: "file-retention-md",
      name: "q4-retention-analysis.md",
      kind: "doc",
      previewSummary: "对比 10 月与 11 月新客留存队列，定位引导流程第三步流失原因并提出收敛方案。",
      previewMeta: "2,460 字",
      sizeLabel: "46 KB",
      sizeBytes: 46000,
      updatedAt: "18 分钟前",
      updatedOrder: 60,
      owner: "林澈",
    },
    {
      id: "file-budget-xlsx",
      name: "channel-budget-forecast.xlsx",
      kind: "sheet",
      previewSummary: "按投放渠道拆分获客成本、转化率与下季度预算上限测算表。",
      previewMeta: "5 张工作表",
      sizeLabel: "248 KB",
      sizeBytes: 248000,
      updatedAt: "2 小时前",
      updatedOrder: 50,
      owner: "周砚",
    },
    {
      id: "file-review-pptx",
      name: "q4-executive-review.pptx",
      kind: "slide",
      previewSummary: "季度管理层汇报演示文稿，覆盖核心转化漏斗与关键实验结论。",
      previewMeta: "18 页",
      sizeLabel: "3.4 MB",
      sizeBytes: 3400000,
      updatedAt: "昨天 17:30",
      updatedOrder: 40,
      owner: "沈舟",
    },
    {
      id: "file-funnel-sql",
      name: "onboarding_funnel_cohort.sql",
      kind: "code",
      previewSummary:
        "SELECT cohort_week, step_index, COUNT(DISTINCT user_id) FROM events GROUP BY 1, 2;",
      previewMeta: "SQL · 94 行",
      sizeLabel: "8.2 KB",
      sizeBytes: 8200,
      updatedAt: "2 天前",
      updatedOrder: 30,
      owner: "顾遥",
    },
    {
      id: "file-journey-png",
      name: "onboarding-flow-diagram.png",
      kind: "image",
      previewSummary: "新版注册与工作区初始化流程图导出稿（2x 高清版）。",
      previewMeta: "2400 × 1350",
      sizeLabel: "1.1 MB",
      sizeBytes: 1100000,
      updatedAt: "3 天前",
      updatedOrder: 20,
      owner: "许诺",
    },
    {
      id: "file-assets-zip",
      name: "campaign-deliverables-v2.zip",
      kind: "archive",
      previewSummary: "打包归档的活动落地页素材、文案对照表与校验清单。",
      previewMeta: "12 项内容",
      sizeLabel: "14.6 MB",
      sizeBytes: 14600000,
      updatedAt: "5 天前",
      updatedOrder: 10,
      owner: "林澈",
    },
  ],
};

export interface RawFolderPayload {
  path: { slug: string; title: string }[];
  folderTitle: string;
  summary: string;
  entries: {
    uid: string;
    filename: string;
    category: "doc" | "sheet" | "code";
    excerpt: string;
    formattedSize: string;
    rawBytes: number;
    modifiedAt: string;
    author: string;
  }[];
}

export const RAW_FOLDER_PAYLOAD: RawFolderPayload = {
  path: [
    { slug: "workspace", title: "工程空间" },
    { slug: "specs", title: "架构规格" },
    { slug: "gateway", title: "网关鉴权改造" },
  ],
  folderTitle: "网关鉴权改造",
  summary: "统一令牌签发、轮换周期与多租户隔离验证资料。",
  entries: [
    {
      uid: "e-1",
      filename: "token-rotation-spec.md",
      category: "doc",
      excerpt: "定义短生命周期访问令牌与刷新令牌双轨轮换时序。",
      formattedSize: "34 KB",
      rawBytes: 34000,
      modifiedAt: "今天 11:05",
      author: "周砚",
    },
    {
      uid: "e-2",
      filename: "verify_signature.ts",
      category: "code",
      excerpt: "export const verifyEnvelope = (payload: string, sig: string) => ...;",
      formattedSize: "5.6 KB",
      rawBytes: 5600,
      modifiedAt: "昨天 19:40",
      author: "顾遥",
    },
  ],
};
