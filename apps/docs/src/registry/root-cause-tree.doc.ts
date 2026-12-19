import { RootCauseTreeBasic } from "@/demos/root-cause-tree/basic";
import { RootCauseTreeClassic } from "@/demos/root-cause-tree/classic";
import type { ComponentDoc } from "./registry.types";

export const ROOT_CAUSE_TREE_DOC: ComponentDoc = {
  slug: "root-cause-tree",
  name: "Root Cause Tree",
  category: "ai",
  registryName: "root-cause-tree",
  createdAt: "2026-12-20",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  description:
    "以 OR/AND 逻辑门故障树呈现 AI Agent 逐项验证假设、排除干扰并自底向上点亮根因路径的过程，点击任意节点可在下方证据面板查看 diff、日志、工具调用与一键修复动作。",
  usage: `import { RootCauseTree } from "@/components/ui/root-cause-tree";

export function Demo() {
  return (
    <RootCauseTree
      failure={{
        id: "root",
        title: "结账单测失败",
        detail: "4 / 12",
        gate: "or",
        children: [
          {
            id: "c1",
            title: "按固定金额传参",
            status: "confirmed",
            verdict: "折扣字段以固定金额而非百分比传出。",
          },
        ],
      }}
      onAction={(cause, action) => console.log(cause.id, action)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 故障树排查与证据面板",
      description:
        "支持点击任意假设节点切换证据与 DIFF 高亮、复制证据内容、隐藏已排除干扰分支，点击底部“重放排查过程”可观看自底向上点亮根因路径的动画。",
      file: "root-cause-tree/basic.tsx",
      Demo: RootCauseTreeBasic,
    },
    {
      slug: "classic",
      name: "Classic · 经典托盘与紧凑节点",
      description:
        "采用微灰节点表面、圆角矩形 OR/AND 门控徽章以及托盘嵌套证据卡的 Classic 外观，保持清晰的信息层级。",
      file: "root-cause-tree/classic.tsx",
      Demo: RootCauseTreeClassic,
      directory: false,
    },
  ],
  api: [
    {
      name: "failure",
      type: "FailureRoot",
      defaultValue: "必填",
      description:
        "故障根节点及嵌套假设子树；支持 OR/AND 门控自动推导确认路径与文件、结论、证据代码块。",
    },
    {
      name: "title",
      type: "string",
      defaultValue: '"根因定位"',
      description: "顶栏标题文案。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "选择清透白底卡片（clean）或微灰托盘与紧凑圆角（classic）外观。",
    },
    {
      name: "formatTime",
      type: "(ms: number) => string",
      defaultValue: "m:ss",
      description: "自定义节点排查时间戳 at（毫秒）的展示格式。",
    },
    {
      name: "onAction",
      type: '(cause: CauseNode, action: "fix" | "retry") => void',
      defaultValue: "undefined",
      description: "传入后在已确认的叶根因证据面板显示“从此重试”和“立即修复”操作按钮。",
    },
  ],
  accessibility: [
    '故障树采用 role="tree" 与 role="treeitem" 单 Tab 停靠点，支持方向键（↑/↓/←/→）、Home/End 在节点间漫游，Enter/Space 切换选中，Esc 取消选中。',
    "容器宽小于 520px 时自动切换为左侧缩进连线列表；证据代码块支持 Tab 聚焦与方向键滚动。",
    "遵循 prefers-reduced-motion：减弱动态效果时关闭加载旋转、排查闪烁与路径绘制动画。",
  ],
};
