import { RepoMapBasicDemo } from "@/demos/repo-map/basic";
import { RepoMapClassicDemo } from "@/demos/repo-map/classic";
import { RepoMapExtensionsDemo } from "@/demos/repo-map/extensions";
import type { ComponentDoc } from "./registry.types";

export const REPO_MAP_DOC: ComponentDoc = {
  slug: "repo-map",
  name: "Repo Map",
  category: "ai",
  registryName: "repo-map",
  createdAt: "2026-12-18",
  dependencies: ["lucide-react", "clsx", "tailwind-merge"],
  description:
    "多智能体协作代码仓库矩形树图：采用 Squarified Treemap 按代码行数、改动量或 Token 权重布局目录与文件，实时呈现 Agent 写入扫光、虚线读取、变更增删行与多方写入冲突警示；按需支持路径搜索、状态筛选、目录聚合深度切换、目录下钻聚焦与底部文件检视栏。",
  usage: `import { RepoMap } from "@/components/ui/repo-map";

export function Demo() {
  return (
    <RepoMap
      title="acme/web"
      branch="feat/token-refresh"
      files={[
        { path: "src/lib/auth.ts", lines: 320, edits: [{ agent: "auth", added: 64, removed: 12 }] },
        { path: "src/lib/session.ts", lines: 240 },
      ]}
      agents={[
        { id: "auth", name: "Auth Agent", file: "src/lib/session.ts", action: "edit" },
      ]}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean 风格与多智能体实时轨迹",
      description:
        "默认 Clean 视觉预设：按目录分组呈现 21 个文件图块，支持点击 Agent 筛选高亮关联文件、悬停与键盘游走查看文件卡，以及步进切换编辑/冲突/化解状态。",
      file: "repo-map/basic.tsx",
      Demo: RepoMapBasicDemo,
    },
    {
      slug: "classic",
      name: "Classic 卡片风格与双 Agent 写入冲突",
      description:
        '使用 surface="classic" 悬浮卡片与胶囊徽章，展示两位 Agent 同时写入 src/lib/session.ts 时的橙色脉冲冲突警示与顶栏冲突计数。',
      file: "repo-map/classic.tsx",
      Demo: RepoMapClassicDemo,
      directory: false,
    },
    {
      slug: "extensions",
      name: "扩展模式：路径搜索、权重切换、目录下钻与文件检视栏",
      description:
        "按需启用 searchable、filterable（已变更/活动中/冲突）、weightModes（行数/改动量/Tokens）、depthOptions（1/2/3 级）、drillable 目录下钻聚焦与 inspectable 底部详情栏。",
      file: "repo-map/extensions.tsx",
      Demo: RepoMapExtensionsDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "files / agents",
      type: "readonly RepoFile[] / readonly RepoAgent[]",
      defaultValue: "files 必填 / []",
      description:
        "仓库文件列表（path、lines、tokens、edits）与活跃智能体列表（id、name、color、file、action: edit|read、task）。",
    },
    {
      name: "title / branch / depth / surface",
      type: 'string / string / number / "clean" | "classic"',
      defaultValue: '"仓库代码地图" / 无 / 2 / "clean"',
      description: "仓库名称、分支徽章、目录分组深度与 Clean/Classic 表面预设。",
    },
    {
      name: "selectedAgent / onSelectedAgentChange / onSelectFile",
      type: "string | null / (id) => void / (file) => void",
      defaultValue: "无",
      description: "受控 Agent 筛选高亮与点击文件节点回调。",
    },
    {
      name: "searchable / filterable / weightModes / depthOptions / drillable / inspectable",
      type: 'boolean / boolean / ("lines"|"churn"|"tokens")[] / number[] / boolean / boolean',
      defaultValue: "均默认关闭",
      description:
        "按需开启路径检索、状态筛选、面积权重切换、目录聚合层级切换、点击目录名下钻与底部文件检视栏。",
    },
  ],
  accessibility: [
    "文件图块采用 Roving Tabindex 单停靠点键盘管理，支持 ← / → / ↑ / ↓ / Home / End 游走并联动显示文件详情卡，Esc 隐藏提示卡并清除筛选。",
    "每个文件按钮的 aria-label 完整播报路径、行数、活跃 Agent 与增删行数；Agent 筛选按钮声明 aria-pressed 与涉及文件数。",
    '内置 aria-live="polite" 播报当前智能体操作位置；编辑扫光、像素闪烁与冲突脉冲均遵循 prefers-reduced-motion。',
  ],
};
