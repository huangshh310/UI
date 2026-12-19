import { RunControlsBasic } from "@/demos/run-controls/basic";
import { RunControlsClassic } from "@/demos/run-controls/classic";
import type { ComponentDoc } from "./registry.types";

export const RUN_CONTROLS_DOC: ComponentDoc = {
  slug: "run-controls",
  name: "Run Controls",
  category: "ai",
  registryName: "run-controls",
  createdAt: "2026-12-20",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  description:
    "将运行中的 AI Agent 所需的全部控制收拢到一张固定高度的卡片内：支持即停即续、重试清除、流式输出途中行内纠偏、多条后续消息排队、对话/执行模式切换、分级权限菜单与上下文占用环。",
  usage: `import { RunControls } from "@/components/ui/run-controls";

export function Demo() {
  return (
    <RunControls
      agent={{ id: "planner", name: "行程助手" }}
      prompt="规划三月杭州四日游"
      answer="第一天从杨公堤与茅家埠出发……"
      status="running"
      context={0.42}
      onStop={() => {}}
      onSteer={(text) => console.log("纠偏:", text)}
      onQueue={(text) => console.log("排队:", text)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 流式执行、行内纠偏与自动出队",
      description:
        "实时演示输出中按 Esc 或点击停止按钮中断、从中断字词处续写、输入文本自动切换为排队/纠偏双按钮，以及本轮完成后自动执行队列中的下一条指令。",
      file: "run-controls/basic.tsx",
      Demo: RunControlsBasic,
    },
    {
      slug: "classic",
      name: "Classic · 托盘分层与高占用上下文警示",
      description:
        "采用柔和浅灰外托盘包裹对话与输入卡片的 Classic 外观，展示已停止态的继续/重试/清除操作与上下文超过 80% 时的橙色警示圆环。",
      file: "run-controls/classic.tsx",
      Demo: RunControlsClassic,
      directory: false,
    },
  ],
  api: [
    {
      name: "agent / prompt / answer / status",
      type: 'RunAgent / string / string / "idle" | "running" | "stopped" | "error" | "done"',
      defaultValue: 'status="idle"',
      description: "代理身份（用于生成 3×3 像素标识）、用户提问、流式回答正文与当前运行状态。",
    },
    {
      name: "steers / queue",
      type: "readonly RunSteer[] / readonly RunQueueItem[]",
      defaultValue: "undefined",
      description: "按字符索引行内插入的纠偏胶囊列表，以及输入框上方的待发排队消息列表。",
    },
    {
      name: "mode / defaultMode / onModeChange",
      type: '"chat" | "act"',
      defaultValue: '"act"',
      description: "受控或非受控的对话/执行模式；切至 chat 模式时权限下拉自动禁用。",
    },
    {
      name: "permission / defaultPermission / onPermissionChange",
      type: '"ask" | "edits" | "full"',
      defaultValue: '"ask"',
      description: "分级执行权限（每次确认 / 自动编辑 / 完全权限），完全权限自动呈红色警示。",
    },
    {
      name: "context / took",
      type: "number / number",
      defaultValue: "undefined",
      description: "上下文窗口占用比例（0–1，达到 0.8 显示警示色）与完成耗时（秒）。",
    },
    {
      name: "onSend / onSteer / onQueue / onUnqueue",
      type: "(text: string) => void / (id: string) => void",
      defaultValue: "undefined",
      description: "发送、运行中纠偏（Enter）、加入排队（Alt+Enter）与移除排队项回调。",
    },
    {
      name: "onStop / onResume / onRetry / onDismiss",
      type: "() => void",
      defaultValue: "undefined",
      description: "停止（Esc）、从中断处继续、重新执行与清除本轮对话回调。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "选择一体白底卡片（clean）或外托盘包裹双面板（classic）外观。",
    },
  ],
  accessibility: [
    "固定高度对话区支持 Tab 聚焦与方向键滚动；输入框动态切换 aria-label 并通过 aria-describedby 说明快捷键。",
    "支持 Enter 发送/纠偏、Alt+Enter 排队、Shift+Enter 换行、Esc 关闭权限菜单或停止运行；模式单选组支持 ←/→，权限菜单支持 ↑/↓/Home/End。",
    '运行状态与队列变化通过 aria-live="polite" 礼貌播报；遵循 prefers-reduced-motion 关闭像素闪烁与脉冲光标。',
  ],
};
