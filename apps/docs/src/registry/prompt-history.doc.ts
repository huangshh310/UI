import { PromptHistoryBasicDemo } from "@/demos/prompt-history/basic";
import { PromptHistoryClassicDemo } from "@/demos/prompt-history/classic";
import { PromptHistoryExtensionsDemo } from "@/demos/prompt-history/extensions";
import type { ComponentDoc } from "./registry.types";

export const PROMPT_HISTORY_DOC: ComponentDoc = {
  slug: "prompt-history",
  name: "Prompt History",
  category: "ai",
  registryName: "prompt-history",
  createdAt: "2026-12-18",
  dependencies: ["lucide-react", "clsx", "tailwind-merge"],
  description:
    "类 Git 轨道的对话提示词版本历史面板：编辑任意提示词即在轨道上分叉出新版本分支，当前路径以蓝色高亮、旧版本淡出保留且可一键切回；可选开启分支筛选搜索、同父版本词级 Diff 对比、收藏标记与失败重试。",
  usage: `import { PromptHistory, type PromptTurn } from "@/components/ui/prompt-history";
import { useState } from "react";

export function Demo() {
  const [turns, setTurns] = useState<PromptTurn[]>([
    { id: "t1", prompt: "起草新版发布公告邮件", files: ["launch-email.docx"], cost: 0.03 },
    { id: "t2", parent: "t1", prompt: "语气改得更轻松活泼", files: ["launch-email.docx", "Email header.fig"], cost: 0.03 },
  ]);
  const [head, setHead] = useState("t2");

  return (
    <PromptHistory
      chat="发布公告邮件"
      turns={turns}
      head={head}
      onEdit={(turn, prompt) => {
        const id = \`t\${turns.length + 1}\`;
        setTurns((prev) => [...prev, { id, parent: turn.parent, prompt, cost: 0.03 }]);
        setHead(id);
      }}
      onOpen={(leaf) => setHead(leaf.id)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean 风格与 Git 轨道分支编辑",
      description:
        "默认 Clean 视觉预设：支持点击蓝色当前路径行内编辑并分叉出新版本轨道，点击淡出的历史分支一键切回该分支末端。",
      file: "prompt-history/basic.tsx",
      Demo: PromptHistoryBasicDemo,
    },
    {
      slug: "classic",
      name: "Classic 托盘风格与实时写作态",
      description:
        '使用 surface="classic" 外托盘与胶囊徽标，演示 writing 状态的文字扫光、3×3 像素 Agent 对角闪烁及已中止分支状态。',
      file: "prompt-history/classic.tsx",
      Demo: PromptHistoryClassicDemo,
      directory: false,
    },
    {
      slug: "extensions",
      name: "扩展模式：分支筛选、检索与词级 Diff 对比",
      description:
        "开启 searchable、filterable、comparable 与收藏/失败重试回调：支持按当前分支/含变更文件/已收藏筛选，点击版本对比图标查看同父版本的提示词词级差异、文件变更与费用变化。",
      file: "prompt-history/extensions.tsx",
      Demo: PromptHistoryExtensionsDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "turns / head",
      type: "readonly PromptTurn[] / string",
      defaultValue: "turns 必填 / 最后一条",
      description:
        "按时间顺序排列的提示词记录（id、prompt、parent、status、files、cost、model）；通过 parent 链路自动计算分支轨道与版本号，head 所在路径呈蓝色高亮。",
    },
    {
      name: "onEdit / onOpen / draft",
      type: "(turn, prompt) => void / (leaf) => void / { id, text } | null",
      defaultValue: "无",
      description:
        "编辑当前分支触发创建同父新版本、点击旧分支切回该分支末端，以及用于回放演示的非抢焦草稿态。",
    },
    {
      name: "agent / chat / title / fileIcon / formatCost",
      type: "PromptAgent / string / string / (name) => ReactNode / (amount) => string",
      defaultValue: 'Assistant / 无 / "Prompt History" / 内置图标 / $0.00',
      description:
        "Agent 标识（用于生成确定性 3×3 像素徽记）、会话主题、标题及自定义文件图标/费用格式。",
    },
    {
      name: "searchable / filterable / comparable",
      type: "boolean / boolean / boolean",
      defaultValue: "false / false / false",
      description:
        "按需启用的扩展能力：关键词搜索、分支/文件/收藏筛选栏与同父版本提示词词级 Diff 对比抽屉。",
    },
    {
      name: "pinnedIds / onTogglePin / onRetry / surface",
      type: 'readonly string[] / (turn) => void / (turn) => void / "clean" | "classic"',
      defaultValue: '[] / 无 / 无 / "clean"',
      description: "关键提示词收藏、失败/中止项重试回调与 Clean/Classic 风格预设。",
    },
  ],
  accessibility: [
    "提示词列表采用单 Tab 停靠点的语义化 <ol>，支持 ↑ / ↓ / Home / End 焦点游走与 Enter / Space 行内编辑或切回旧分支。",
    '当前 head 节点声明 aria-current="step"，头部计数区通过 aria-live="polite" 播报变更；编辑框支持 Esc 取消并归还焦点。',
    "所有分支状态（失败徽标、已中止文案、v2/v3 版本号）均不仅靠颜色传达；全部轨道绘制、流光与像素闪烁动效受 prefers-reduced-motion 保护。",
  ],
};
