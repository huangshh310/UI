import type { ComponentDoc } from "./registry.types";

export const RUN_CONTROLS_DOC: ComponentDoc = {
  slug: "run-controls",
  name: "Run Controls",
  category: "ai",
  registryName: "run-controls",
  createdAt: "2026-12-20",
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
      onSend={(text) => startRun(text)}
      onStop={() => abortRun()}
      onSteer={(text) => steerRun(text)}
      onQueue={(text) => enqueueRun(text)}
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
    },
    {
      slug: "classic",
      name: "Classic · 托盘分层与高占用上下文警示",
      description:
        "采用柔和浅灰外托盘包裹对话与输入卡片的 Classic 外观，展示已停止态的继续/重试/清除操作与上下文超过 80% 时的橙色警示圆环。",
      file: "run-controls/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "agent",
      type: "RunAgent",
      defaultValue: "—",
      description: "执行代理身份，提供时显示名称并以 id 生成 3×3 像素标识。",
    },
    {
      name: "prompt",
      type: "string",
      defaultValue: "—",
      description: "当前轮次的用户提问正文。",
    },
    {
      name: "answer",
      type: "string",
      defaultValue: '""',
      description: "流式或完整的回答正文。",
    },
    {
      name: "status",
      type: '"idle" | "running" | "stopped" | "error" | "done"',
      defaultValue: '"idle"',
      description: "当前运行状态。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: 'status 为 "error" 时展示的错误信息，以 role="alert" 播报。',
    },
    {
      name: "steers",
      type: "readonly RunSteer[]",
      defaultValue: "—",
      description: "按字符索引行内插入的纠偏胶囊列表。",
    },
    {
      name: "queue",
      type: "readonly RunQueueItem[]",
      defaultValue: "—",
      description: "输入框上方的待发排队消息列表。",
    },
    {
      name: "value",
      type: "string",
      defaultValue: "—",
      description: "受控的输入框内容。",
    },
    {
      name: "defaultValue",
      type: "string",
      defaultValue: '""',
      description: "非受控的输入框初始内容。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用输入框与发送、纠偏、排队及权限操作。",
    },
    {
      name: "mode",
      type: '"chat" | "act"',
      defaultValue: "—",
      description: "受控的对话/执行模式；切至 chat 模式时权限菜单自动禁用。",
    },
    {
      name: "defaultMode",
      type: '"chat" | "act"',
      defaultValue: '"act"',
      description: "非受控的初始运行模式。",
    },
    {
      name: "permission",
      type: '"ask" | "edits" | "full"',
      defaultValue: "—",
      description: "受控的执行权限级别（每次确认 / 自动编辑 / 完全权限）。",
    },
    {
      name: "defaultPermission",
      type: '"ask" | "edits" | "full"',
      defaultValue: '"ask"',
      description: "非受控的初始执行权限级别。",
    },
    {
      name: "context",
      type: "number",
      defaultValue: "—",
      description: "上下文窗口占用比例（0~1），达到 0.8 时显示警示色。",
    },
    {
      name: "took",
      type: "number",
      defaultValue: "—",
      description: "完成耗时（秒）。",
    },
    {
      name: "placeholder",
      type: "string",
      defaultValue: "随状态切换",
      description: "输入框占位文案。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "选择一体卡片（clean）或外托盘包裹双面板（classic）外观。",
    },
    {
      name: "formatElapsed",
      type: "(seconds: number) => string",
      defaultValue: '"m:ss"',
      description: "覆盖完成耗时格式化。",
    },
    {
      name: "labels",
      type: "Partial<RunControlsLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部按钮、提示、权限选项与无障碍文案。",
    },
    {
      name: "onValueChange",
      type: "(value: string) => void",
      defaultValue: "—",
      description: "输入框内容变更时触发。",
    },
    {
      name: "onModeChange",
      type: "(mode: RunMode) => void",
      defaultValue: "—",
      description: "切换对话/执行模式时触发。",
    },
    {
      name: "onPermissionChange",
      type: "(permission: RunPermission) => void",
      defaultValue: "—",
      description: "切换代理执行权限时触发。",
    },
    {
      name: "onSend",
      type: "(text: string) => void",
      defaultValue: "—",
      description: "非运行态发送消息回调；未提供时不渲染发送按钮。",
    },
    {
      name: "onSteer",
      type: "(text: string) => void",
      defaultValue: "—",
      description: "运行中立即纠偏回调（Enter）；未提供时不渲染纠偏按钮。",
    },
    {
      name: "onQueue",
      type: "(text: string) => void",
      defaultValue: "—",
      description: "运行中加入待发队列回调（Alt+Enter）；未提供时不渲染排队按钮。",
    },
    {
      name: "onUnqueue",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "移除待发队列条目的回调；未提供时不渲染移除按钮。",
    },
    {
      name: "onStop",
      type: "() => void",
      defaultValue: "—",
      description: "停止当前运行回调（Esc）；未提供时不渲染停止按钮。",
    },
    {
      name: "onResume",
      type: "() => void",
      defaultValue: "—",
      description: "停止或中断后从当前位置继续回调；未提供时不渲染继续按钮。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "重新执行本轮对话回调；未提供时不渲染重试按钮。",
    },
    {
      name: "onDismiss",
      type: "() => void",
      defaultValue: "—",
      description: "清除本轮对话回调；未提供时不渲染清除按钮。",
    },
    {
      name: "onCopy",
      type: "(answer: string) => void",
      defaultValue: "—",
      description: "完成态复制回答正文成功后的回调。",
    },
  ],
  accessibility: [
    "固定高度对话区支持 Tab 聚焦与方向键滚动；输入框动态切换 aria-label 并通过 aria-describedby 说明快捷键。",
    "支持 Enter 发送/纠偏、Alt+Enter 排队、Shift+Enter 换行、Esc 关闭权限菜单或停止运行；模式单选组支持 ←/→，权限菜单支持 ↑/↓/Home/End。",
    '运行状态与队列变化通过 aria-live="polite" 礼貌播报，错误信息使用 role="alert"；遵循 prefers-reduced-motion 关闭像素闪烁与脉冲光标。',
  ],
};
