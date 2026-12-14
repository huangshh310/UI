import CommitTrailBasicDemo from "@/demos/commit-trail/basic";
import type { ComponentDoc } from "./registry.types";

export const COMMIT_TRAIL_DOC: ComponentDoc = {
  slug: "commit-trail",
  name: "Commit Trail",
  description:
    "一条蓝色轨迹串起分支上的提交：单行信息、变更类型与相对时间，展开看作者、可复制哈希与文件增删行，合并提交折叠它带进来的子提交。",
  category: "ai",
  registryName: "commit-trail",
  dependencies: ["@base-ui/react", "class-variance-authority", "lucide-react"],
  createdAt: "2026-12-14",
  usage: `import { CommitTrail } from "@/components/ui/commit-trail";

export function History({ branches }) {
  return (
    <CommitTrail
      branches={branches}
      defaultBranch="main"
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
      Demo: CommitTrailBasicDemo,
    },
  ],
  api: [
    {
      name: "branches",
      type: "CommitTrailBranch[]",
      defaultValue: "—",
      description:
        "分支列表，第一项为默认分支。每条提交提供 hash、message、author、time、date、files、additions、deletions；author 可选 coauthor 表示智能体协作署名，kind 显示变更类型，status 为 running 时以 Committing 替代相对时间，body 是详情正文，defaultOpen 控制初始展开。children 把合并进来的子提交折叠在下方。message 中反引号包裹的分支名或文件名渲染为 chip。",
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
  ],
  accessibility: [
    "每个提交行是带 aria-expanded 与 aria-controls 的按钮；详情收起时容器同时设置 aria-hidden 与 inert，焦点与读屏都不会进入折叠内容。",
    "合并提交的子提交只在展开后进入可访问树，折叠时列表项数量与屏幕可见项一致。",
    "进行中的提交同时用旋转圆弧与「Committing」文字表达，不依赖颜色；动效在 prefers-reduced-motion 下停止。",
    "窄容器下类型标签收敛为同色圆点，完整类型文字仍保留在可访问名称与 title 中。",
    "可访问名称包含提交信息、作者、类型标签与相对时间或进行中状态；作者同时以 sr-only 文本提供，不依赖 title。",
    "复制按钮在「复制提交哈希 / 已复制哈希」之间切换可访问名称，并保留 1.5 秒成功状态。",
    "分支菜单使用 menuitemradio，支持键盘展开、方向键切换与 Escape 关闭。",
    "滚动区域可键盘聚焦并有焦点环；行内焦点环保持可见；展开、折叠与复制反馈遵循 prefers-reduced-motion。",
  ],
};
