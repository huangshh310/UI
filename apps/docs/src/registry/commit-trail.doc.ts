import type { ComponentDoc } from "./registry.types";

export const COMMIT_TRAIL_DOC: ComponentDoc = {
  slug: "commit-trail",
  name: "Commit Trail",
  description:
    "一条蓝色轨迹串起分支上的提交：数据由使用者经 data 提供并可经 adapter 转换，单行信息、变更类型与相对时间一目了然，展开看作者、可复制哈希与文件增删行，合并提交折叠它带进来的子提交。",
  category: "ai",
  registryName: "commit-trail",
  createdAt: "2026-12-14",
  usage: `import { CommitTrail, type CommitTrailBranch } from "@/components/ui/commit-trail";

interface ApiBranch {
  ref: string;
  commits: { sha: string; subject: string; author: string; time: string; date: string }[];
}

const toBranches = (rows: ApiBranch[]): CommitTrailBranch[] =>
  rows.map((row) => ({
    name: row.ref,
    commits: row.commits.map((c) => ({
      hash: c.sha,
      message: c.subject,
      author: { name: c.author },
      time: c.time,
      date: c.date,
      files: 1,
      additions: 0,
      deletions: 0,
    })),
  }));

export function History({ branches, isLoading, error, refetch }: {
  branches?: ApiBranch[];
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <CommitTrail
      data={branches}
      adapter={toBranches}
      defaultBranch="main"
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onBranchChange={(name) => track("branch", name)}
      onCopyHash={(hash) => track("copy-hash", hash)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "分支、合并与提交详情",
      description:
        "main 分支显示 11 个提交，首个提交以旋转圆弧和 Committing 表示进行中；invoice-pdf 合并默认展开 3 个子提交，tax-rates 合并可再展开；点击提交展开作者、完整日期、哈希、文件数与增删行，复制按钮反馈已复制；头部菜单切换分支，计数与行同步更新。",
      file: "commit-trail/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动提交区的加载骨架、空态与带重试的错误态；头部栏在各状态下保持可见。",
      file: "commit-trail/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description:
        "data 直接传入后端提交历史结构，adapter 转换为 CommitTrailBranch[]；同时演示 labels 覆盖。",
      file: "commit-trail/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "CommitTrailBranch[] | TSource",
      defaultValue: "—",
      description:
        "分支列表，第一项为默认分支；缺省或当前分支无提交时进入空态。message 中反引号包裹的分支名或文件名渲染为 chip。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => CommitTrailBranch[]",
      defaultValue: "—",
      description: "把自有接口数据转换为 CommitTrailBranch[]；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时按当前分支是否有提交推导。",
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
      name: "branch",
      type: "string",
      defaultValue: "—",
      description: "受控当前分支名；提供时切换分支不写内部状态，只触发 onBranchChange。",
    },
    {
      name: "defaultBranch",
      type: "string",
      defaultValue: "branches[0].name",
      description: "非受控初始分支名。",
    },
    {
      name: "labels",
      type: "Partial<CommitTrailLabels>",
      defaultValue: "中英默认文案",
      description: "覆盖头部计数、分支菜单、进行中、变更类型标签、复制提示与数据状态文案。",
    },
    {
      name: "onBranchChange",
      type: "(branch: string) => void",
      defaultValue: "—",
      description: "从分支菜单选择后回调，参数为分支名。",
    },
    {
      name: "onCopyHash",
      type: "(hash: string) => void",
      defaultValue: "—",
      description: "复制完整提交哈希后回调；组件同时尝试写入系统剪贴板。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "每个提交行是带 aria-expanded 与 aria-controls 的按钮；详情收起时容器同时设置 aria-hidden 与 inert，焦点与读屏都不会进入折叠内容。",
    "合并提交的子提交只在展开后进入可访问树，折叠时列表项数量与屏幕可见项一致。",
    "加载态标记 aria-busy，错误态以 role=alert 播报；进行中的提交同时用旋转圆弧与「Committing」文字表达，不依赖颜色。",
    "窄容器下类型标签收敛为同色圆点，完整类型文字仍保留在可访问名称与 title 中。",
    "复制按钮在「复制提交哈希 / 已复制哈希」之间切换可访问名称，并保留 1.5 秒成功状态。",
    "分支菜单使用 menuitemradio，支持键盘展开、方向键切换与 Escape 关闭；滚动区域可键盘聚焦并有焦点环。",
  ],
};
