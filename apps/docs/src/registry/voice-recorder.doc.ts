/**
 * VoiceRecorder 的文档数据：示例清单、API 表格、可访问性说明。
 */
import VoiceRecorderBasicDemo from "@/demos/voice-recorder/basic";
import VoiceRecorderInteractiveDemo from "@/demos/voice-recorder/interactive";
import VoiceRecorderLiveMicDemo from "@/demos/voice-recorder/live-mic";
import type { ComponentDoc } from "./registry.types";

export const VOICE_RECORDER_DOC: ComponentDoc = {
  slug: "voice-recorder",
  name: "VoiceRecorder",
  description:
    "composer 内嵌的语音波形录制条：右对齐流动波形直写 DOM 不走 React state，tabular-nums 计时，错误态变红；电平注入优先、支持 AnalyserNode 内部分析，组件永不自行请求麦克风。",
  category: "ai",
  registryName: "voice-recorder",
  dependencies: ["clsx", "tailwind-merge", "class-variance-authority", "lucide-react"],
  usage: `import { VoiceRecorder } from "@/components/ui/voice-recorder";

export function Demo() {
  return (
    <VoiceRecorder
      state="recording"
      levels={levels}
      onCancel={() => discard()}
      onConfirm={() => save()}
    />
  );
}`,
  createdAt: "2026-12-12",
  specimens: [
    {
      slug: "basic",
      name: "三态总览：待录音、录音中与错误态",
      description:
        "idle 基线波形、recording 注入模拟电平的流动波形与计时、error 的 destructive 变红并排对照。",
      file: "voice-recorder/basic.tsx",
      Demo: VoiceRecorderBasicDemo,
    },
    {
      slug: "interactive",
      name: "完整录音流程：取消、确认与错误注入",
      description:
        "从开始录音到确认生成语音卡片的完整闭环；中途可注入错误观察确认按钮禁用、取消仍可用的错误态契约。",
      file: "voice-recorder/interactive.tsx",
      Demo: VoiceRecorderInteractiveDemo,
    },
    {
      slug: "live-mic",
      name: "真实麦克风流驱动（AnalyserNode 内部分析）",
      description:
        "权限请求由使用方显式触发，拿到 MediaStream 后交给组件内部分析实时电平——职责分工的真实写照。",
      file: "voice-recorder/live-mic.tsx",
      Demo: VoiceRecorderLiveMicDemo,
    },
  ],
  api: [
    {
      name: "state",
      type: '"idle" | "recording" | "error"',
      defaultValue: "—（必填）",
      description: "录音流程状态：待录音基线、录音中实时波形、错误态 destructive 变红。",
    },
    {
      name: "levels",
      type: "readonly number[]",
      defaultValue: "undefined",
      description:
        "注入的电平数组（0~1，按时间先后追加，最新在末尾）。注入优先于 stream 内部分析——宿主有自己的采样管线时直接喂电平。",
    },
    {
      name: "stream",
      type: "MediaStream | null",
      defaultValue: "undefined",
      description:
        "外部持有的麦克风流。无注入电平时组件用 AnalyserNode 内部分析；组件永不调用 getUserMedia，权限请求是使用方的事。",
    },
    {
      name: "elapsedMs",
      type: "number",
      defaultValue: "内部走字计时",
      description: "受控的已录音时长（毫秒）；缺省时组件在 recording 期间自动计时。",
    },
    {
      name: "errorMessage",
      type: "string",
      defaultValue: '"录音失败，请重试"',
      description: "error 状态的错误文案，以 role=alert 播报。",
    },
    {
      name: "onCancel / onConfirm",
      type: "() => void",
      defaultValue: "undefined",
      description: "取消与确认回调。idle 态双双禁用；error 态确认禁用、取消可用。",
    },
    {
      name: "barCount",
      type: "number",
      defaultValue: "40",
      description: "波形竖条数量。",
    },
    {
      name: "cancelLabel / confirmLabel",
      type: "string",
      defaultValue: '"取消录音" / "确认录音"',
      description: "操作按钮的无障碍标签。",
    },
    {
      name: "useVoiceLevels",
      type: "hook",
      defaultValue: "—",
      description:
        "useVoiceLevels(stream) → { levelsRef }：AnalyserNode → 归一化电平环形缓冲（可变引用，rAF 读取不走 React state），供自建录制 UI 复用。",
    },
    {
      name: "formatVoiceDuration",
      type: "(ms: number) => string",
      defaultValue: "—",
      description: "毫秒 → m:ss 格式化，与 tabular-nums 等宽数字搭配使用。",
    },
  ],
  accessibility: [
    "录音状态由 role=status 文本播报（「正在录音 0:12」），波形装饰性 aria-hidden，不产生重复播报；错误文案以 role=alert 播报。",
    "prefers-reduced-motion 下滚动波形降级为静态电平柱：全体竖条等高齐刷跟随当前电平，不再呈现滚动的时间感，过渡动画同步取消。",
    "实时电平在 rAF 循环里直写 DOM style，完全绕过 React state——60fps 可视化不付出每帧重渲染的成本。",
    "职责边界：audio-waves 是装饰性波形展示组件（视觉氛围）；VoiceRecorder 是录音输入流程组件（状态机、计时、操作与实时电平）。",
    "安全红线：组件从不调用 getUserMedia，麦克风权限请求与音轨释放始终是使用方的事；内部分析图不接入扬声器，纯旁听不回放。",
  ],
};
