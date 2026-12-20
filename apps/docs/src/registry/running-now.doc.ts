import { RunningNowBasic } from "@/demos/running-now/basic";
import { RunningNowClassic } from "@/demos/running-now/classic";
import type { ComponentDoc } from "./registry.types";

export const RUNNING_NOW_DOC: ComponentDoc = {
  slug: "running-now",
  name: "Running Now",
  category: "ai",
  registryName: "running-now",
  createdAt: "2026-12-20",
  dependencies: ["lucide-react", "clsx", "tailwind-merge"],
  description:
    "适合嵌入顶栏或侧边栏的后台任务状态胶囊与展开浮层，展示各 AI Agent 任务的扇形步骤进度、暂停/继续控制以及等待人工介入的快捷打开入口。",
  usage: `import { RunningNow, type RunningTask } from "@/components/ui/running-now";

const tasks: RunningTask[] = [
  { id: "1", title: "数据导入管道", step: "写入向量分块", done: 2, total: 4, state: "running" },
  { id: "2", title: "退款复核", step: "确认退款审批", done: 2, total: 3, state: "needs-you" },
];

export function Demo() {
  return (
    <RunningNow
      tasks={tasks}
      onPause={(id) => console.log("pause", id)}
      onResume={(id) => console.log("resume", id)}
      onOpen={(id) => console.log("open", id)}
      onOpenAll={() => console.log("open all")}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 顶栏胶囊与后台任务浮层",
      description:
        "展示运行中、待处理与已暂停三类后台任务；点击暂停/继续切换状态，点击待处理任务的「打开」完成审批并同步更新触发器计数。",
      file: "running-now/basic.tsx",
      Demo: RunningNowBasic,
    },
    {
      slug: "classic",
      name: "Classic · 托盘浮层与嵌套任务列表",
      description:
        "采用柔和浅灰外托盘包裹内嵌任务卡片的 Classic 外观，底部点击「查看全部任务」可重置演示任务状态。",
      file: "running-now/classic.tsx",
      Demo: RunningNowClassic,
      directory: false,
    },
  ],
  api: [
    {
      name: "tasks",
      type: "readonly RunningTask[]",
      defaultValue: "必填",
      description: "后台任务列表，组件严格保留调用方顺序渲染，不随状态切换自动重排。",
    },
    {
      name: "open / defaultOpen / onOpenChange",
      type: "boolean / boolean / (open: boolean) => void",
      defaultValue: "undefined / false / undefined",
      description: "支持受控与非受控模式切换浮层展开状态。",
    },
    {
      name: "onPause / onResume / onOpen / onOpenAll",
      type: "(id: string) => void / () => void",
      defaultValue: "undefined",
      description: "任务暂停、继续、单条打开以及底部「查看全部任务」动作回调。",
    },
    {
      name: "align",
      type: '"start" | "end"',
      defaultValue: '"end"',
      description: "浮层相对触发胶囊的水平对齐方向。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "选择一体白底卡片（clean）或外托盘嵌套列表（classic）外观。",
    },
    {
      name: "labels",
      type: "RunningNowLabels",
      defaultValue: "内置简体中文",
      description: "覆盖标题、状态文案与按钮标签文本。",
    },
  ],
  accessibility: [
    '触发按钮声明 aria-haspopup="dialog"、aria-expanded 与 aria-controls，窄屏下将状态文字转为 sr-only 保持完整无障碍名称。',
    '展开浮层使用 role="dialog" 与 aria-labelledby，支持 ArrowUp / ArrowDown / Home / End 在任务行间移动焦点，按 Escape 关闭并恢复焦点到触发按钮。',
    '内置 aria-live="polite" 区域实时播报运行中与待处理任务数量变化，任务列表容器支持键盘滚动。',
  ],
};
