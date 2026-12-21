import type { ComponentDoc } from "./registry.types";

export const AI_DIFF_REVIEW_DOC: ComponentDoc = {
  slug: "ai-diff-review",
  name: "AI Diff Review",
  description:
    "AI 代码与配置变更审阅组件集合：包含行级勾选审阅（AiDiffReview）与 Hunk 级流式双视图审阅（HunkDiffReview），支持 Unified / Split 视图切换、词法级行内差异高亮、22 格增删比例条、逐块接受/拒绝/撤销与 J/K/A/R/U/S 键盘驱动。",
  category: "ai",
  registryName: "ai-diff-review",
  createdAt: "2026-11-22",
  usage: `import { AiDiffReview, type AiDiffReviewData } from "@/components/ui/ai-diff-review";

interface PatchResponse {
  path: string;
  syntax: string;
  rows: { key: string; lineNo: number; kind: "context" | "remove" | "add"; raw: string }[];
}

const toDiffData = (res: PatchResponse): AiDiffReviewData => ({
  fileName: res.path,
  language: res.syntax,
  lines: res.rows.map((row) => ({
    id: row.key,
    lineNumber: row.lineNo,
    type: row.kind,
    content: row.raw,
  })),
});

export function PatchReview({ patch, isLoading, error, refetch, applied, applyPatch }: {
  patch?: PatchResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  applied: boolean;
  applyPatch: (lineIds: string[]) => void;
}) {
  return (
    <AiDiffReview
      title="待审阅变更"
      data={patch}
      adapter={toDiffData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      applied={applied}
      onApply={applyPatch}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "曜石暗色差异舞台与行级采纳",
      description: '使用 theme="obsidian" 在曜石暗色代码视口中审阅增删行，支持逐行勾选与应用回调。',
      file: "ai-diff-review/basic.tsx",
    },
    {
      slug: "hunk-review",
      name: "Hunk 级流式双视图审阅（Unified / Split）",
      description:
        "基于 HunkDiffReview：展示文件图标、22 格增删比例条、词法级行内差异高亮、逐块接受 / 拒绝 / 撤销、批量裁决、J/K/A/R/U/S 快捷键与流式写入重播。",
      file: "ai-diff-review/hunk-review.tsx",
      directory: false,
    },
    {
      slug: "hunk-streaming",
      name: "Hunk 审阅 · 智能体流式写入中（shown）",
      description:
        "通过 shown 控制已流式写入的行数，写作中的变更块展示加载状态，底栏批量操作在写入完成前保持禁用且容器高度稳定不跳动。",
      file: "ai-diff-review/hunk-streaming.tsx",
      directory: false,
    },
    {
      slug: "hunk-compact",
      name: "Hunk 审阅 · 单块变更与默认分栏视图",
      description: '通过 defaultView="split" 与较矮 bodyHeight 呈现精简的单变更块左右对照审阅。',
      file: "ai-diff-review/hunk-compact.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动差异视口区域的加载骨架、空态与带重试的错误态；文件标题栏在各状态下保持可见。",
      file: "ai-diff-review/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入补丁接口与受控勾选",
      description:
        "data 直接传入后端补丁响应，adapter 转换为 AiDiffReviewData；演示 selectedIds 受控、applied 状态与 labels 覆盖。",
      file: "ai-diff-review/adapter.tsx",
      directory: false,
    },
    {
      slug: "config",
      name: "自适应主题 JSON 清单变更审阅",
      description: '使用 theme="adaptive" 跟随宿主浅色/深色主题审阅配置文件增删。',
      file: "ai-diff-review/config.tsx",
      directory: false,
    },
    {
      slug: "copy-rewrite",
      name: "C 端文案与邮件润色审阅",
      description: "在自适应浅色/深色主题下逐行对比 AI 文案润色建议，一键采纳或驳回。",
      file: "ai-diff-review/copy-rewrite.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AiDiffReviewData | TSource",
      defaultValue: "—",
      description: "差异数据：fileName、lines 及可选 summary、language；缺省或无差异行时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AiDiffReviewData",
      defaultValue: "—",
      description: "把自有接口数据转换为 AiDiffReviewData；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有差异行数据为 success，否则为 empty。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误态展示的错误信息。",
    },
    {
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "骨架",
      description: "替换默认加载态。",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "空态卡片",
      description: "替换默认空态。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态。",
    },
    {
      name: "labels",
      type: "Partial<AiDiffReviewLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部文案（全选、采纳行标签、勾选统计、按钮与状态文案等）。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: '"变更审阅"',
      description: "非成功态或无 data.fileName 时显示在顶部的标题。",
    },
    {
      name: "theme",
      type: '"obsidian" | "adaptive"',
      defaultValue: '"adaptive"',
      description: "差异视口主题（自适应宿主主题或曜石暗色舞台）。",
    },
    {
      name: "compact",
      type: "boolean",
      defaultValue: "false",
      description: "是否启用紧凑行距。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用勾选与提交操作（例如流式生成或提交中）。",
    },
    {
      name: "applied",
      type: "boolean",
      defaultValue: "false",
      description: "是否处于已应用状态；由外部状态控制，组件不自行模拟成功。",
    },
    {
      name: "selectedIds",
      type: "string[]",
      defaultValue: "—",
      description: "受控的已勾选变更行 ID 列表。",
    },
    {
      name: "defaultSelectedIds",
      type: "string[]",
      defaultValue: "全部变更行",
      description: "非受控的初始勾选变更行 ID 列表。",
    },
    {
      name: "formatValue",
      type: "(value: number) => string",
      defaultValue: "本地化数字",
      description: "覆盖增删统计、勾选计数与行号的数字格式化。",
    },
    {
      name: "onSelectedIdsChange",
      type: "(ids: string[]) => void",
      defaultValue: "—",
      description: "勾选变更行集合变化时触发。",
    },
    {
      name: "onApply",
      type: "(acceptedLineIds: string[]) => void",
      defaultValue: "—",
      description: "应用变更回调；未提供时不渲染应用按钮。",
    },
    {
      name: "onRejectAll",
      type: "() => void",
      defaultValue: "—",
      description: "放弃全部变更回调；未提供时不渲染放弃按钮。",
    },
    {
      name: "onReset",
      type: "() => void",
      defaultValue: "—",
      description: "已应用态点击重置按钮时触发；仅在 applied 为 true 且提供时渲染。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "shown",
      type: "number",
      defaultValue: "全部行",
      description: "HunkDiffReview 跨所有变更块已流式写入的总行数；小于总行数时进入写入中状态。",
    },
    {
      name: "bodyHeight",
      type: "number",
      defaultValue: "440",
      description: "HunkDiffReview 中部滚动代码区的固定高度（像素），保持外框稳定不跳动。",
    },
    {
      name: "view",
      type: '"unified" | "split"',
      defaultValue: "—",
      description: "HunkDiffReview 受控差异视图模式（容器宽 >= 560px 时展示分栏）。",
    },
    {
      name: "defaultView",
      type: '"unified" | "split"',
      defaultValue: '"unified"',
      description: "HunkDiffReview 非受控初始差异视图模式。",
    },
    {
      name: "verdicts",
      type: "Record<string, HunkDiffVerdict>",
      defaultValue: "—",
      description: "HunkDiffReview 受控各变更块裁决映射（pending / accepted / rejected）。",
    },
    {
      name: "handleRef",
      type: "Ref<HunkDiffHandle>",
      defaultValue: "—",
      description:
        "HunkDiffReview 命令式审阅句柄（next / prev / accept / reject / undo / toggleView / apply）。",
    },
    {
      name: "onViewChange",
      type: '(view: "unified" | "split") => void',
      defaultValue: "—",
      description: "HunkDiffReview 切换单栏或分栏视图时触发。",
    },
    {
      name: "onVerdictsChange",
      type: "(verdicts: Record<string, HunkDiffVerdict>) => void",
      defaultValue: "—",
      description: "HunkDiffReview 变更块裁决状态变化时触发。",
    },
    {
      name: "onOpenFile",
      type: "(file: string) => void",
      defaultValue: "—",
      description: "HunkDiffReview 已应用态点击打开文件按钮时触发；未提供时不渲染该按钮。",
    },
  ],
  accessibility: [
    "容器以文件标题作为可访问名称（aria-labelledby），加载态标记 aria-busy，错误态以 role=alert 播报。",
    "每条变更行同时提供 + / - 符号前缀、行号与带独立 aria-label 的复选框；横向滚动差异视口支持键盘聚焦。",
  ],
};
