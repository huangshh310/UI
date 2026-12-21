/**
 * VoiceRecorder 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const VOICE_RECORDER_DOC: ComponentDoc = {
  slug: "voice-recorder",
  name: "VoiceRecorder",
  description:
    "composer 内嵌的语音波形录制条：右对齐流动波形直写 DOM 不走 React state，tabular-nums 计时，错误态变红；电平注入优先、支持 AnalyserNode 内部分析，组件永不自行请求麦克风。",
  category: "ai",
  registryName: "voice-recorder",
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
    },
    {
      slug: "voice-note",
      name: "VoiceNote · 语音笔记播放器与逐词同步逐字稿",
      description:
        "38×7 点阵波形随播放进度逐列着墨并支持拖拽与 ±2s 键盘跳转，倍速按钮在 1× / 1.5× / 2× 间滚动切换，逐字稿逐词同步亮起且支持平滑折叠。",
      file: "voice-recorder/voice-note.tsx",
      directory: false,
    },
    {
      slug: "interactive",
      name: "完整录音流程：取消、确认与错误注入",
      description:
        "从开始录音到确认生成语音卡片的完整闭环；中途可注入错误观察确认按钮禁用、取消仍可用的错误态契约。",
      file: "voice-recorder/interactive.tsx",
    },
    {
      slug: "live-mic",
      name: "真实麦克风流驱动（AnalyserNode 内部分析）",
      description:
        "权限请求由使用方显式触发，拿到 MediaStream 后交给组件内部分析实时电平——职责分工的真实写照。",
      file: "voice-recorder/live-mic.tsx",
    },
  ],
  api: [
    {
      name: "state",
      type: '"idle" | "recording" | "error"',
      defaultValue: "—",
      description: "受控录音流程状态：待录音基线、录音中实时波形、错误态 destructive 变红。",
    },
    {
      name: "defaultState",
      type: '"idle" | "recording" | "error"',
      defaultValue: '"idle"',
      description: "非受控模式下的初始录音状态。",
    },
    {
      name: "onStateChange",
      type: "(state: VoiceRecorderState) => void",
      defaultValue: "—",
      description: "录音状态变化时触发。",
    },
    {
      name: "levels",
      type: "readonly number[]",
      defaultValue: "—",
      description:
        "注入的电平数组（0~1，按时间先后追加，最新在末尾）。注入优先于 stream 内部分析。",
    },
    {
      name: "stream",
      type: "MediaStream | null",
      defaultValue: "—",
      description:
        "外部持有的麦克风流。无注入电平时组件用 AnalyserNode 内部分析；组件永不调用 getUserMedia。",
    },
    {
      name: "elapsedMs",
      type: "number",
      defaultValue: "内部走字计时",
      description: "受控的已录音时长（毫秒）；缺省时组件在 recording 期间自动计时。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "表单禁用态：禁用全部操作按钮并设置 aria-disabled。",
    },
    {
      name: "required",
      type: "boolean",
      defaultValue: "false",
      description: "表单必填态：向辅助技术标记 aria-required。",
    },
    {
      name: "readOnly",
      type: "boolean",
      defaultValue: "false",
      description: "表单只读态：阻止取消与确认操作并标记 aria-readonly。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误提示内容；提供时进入错误态，以 role=alert 播报并标记 aria-invalid。",
    },
    {
      name: "errorMessage",
      type: "string",
      defaultValue: '"录音失败，请重试"',
      description: "兼容属性：error 未提供时作为错误态文案展示。",
    },
    {
      name: "barCount",
      type: "number",
      defaultValue: "40",
      description: "波形竖条数量。",
    },
    {
      name: "formatDuration",
      type: "(ms: number) => string",
      defaultValue: "formatVoiceDuration",
      description: "覆盖录音时长格式化（默认 m:ss）。",
    },
    {
      name: "labels",
      type: "Partial<VoiceRecorderLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部文案（idle、recording、error、cancel、confirm）。",
    },
    {
      name: "cancelLabel",
      type: "string",
      defaultValue: '"取消录音"',
      description: "取消按钮的无障碍标签（优先于 labels.cancel）。",
    },
    {
      name: "confirmLabel",
      type: "string",
      defaultValue: '"确认录音"',
      description: "确认按钮的无障碍标签（优先于 labels.confirm）。",
    },
    {
      name: "onCancel",
      type: "() => void",
      defaultValue: "—",
      description: "取消按钮回调；未提供时不渲染取消按钮。",
    },
    {
      name: "onConfirm",
      type: "() => void",
      defaultValue: "—",
      description: "确认按钮回调；未提供时不渲染确认按钮。",
    },
    {
      name: "words / duration / src / peaks",
      type: "VoiceNoteWord[] / number / string / number[]",
      defaultValue: "—",
      description:
        "VoiceNote 逐词时间戳、总时长（秒）、可选音频地址（省略时使用内置时钟播放）及可选波形幅度数组。",
    },
    {
      name: "rates / defaultTranscript / handleRef",
      type: "number[] / boolean / Ref<VoiceNoteHandle>",
      defaultValue: "[1, 1.5, 2] / true",
      description:
        "VoiceNote 倍速循环档位、初始逐字稿展开态与命令式句柄（play / pause / seek / speed / transcript）。",
    },
  ],
  accessibility: [
    "录音状态由 role=status 文本播报（「正在录音 0:12」），波形装饰性 aria-hidden，不产生重复播报；错误文案以 role=alert 播报并附带 aria-invalid。",
    "支持 disabled、required、readOnly 表单状态语义，未提供回调的操作按钮不渲染。",
    "VoiceNote 波形进度条采用原生 range 滑块提供完整键盘（←/→ ±2s、Home/End）与 aria-valuetext 播报，逐字稿按钮声明 aria-expanded / aria-controls。",
    "prefers-reduced-motion 下滚动波形降级为静态电平柱，VoiceNote 滚动数字与折叠动画自动取消过渡。",
    "实时电平在 rAF 循环里直写 DOM style，完全绕过 React state——60fps 可视化不付出每帧重渲染的成本。",
    "安全红线：组件从不调用 getUserMedia，麦克风权限请求与音轨释放始终是使用方的事；内部分析图不接入扬声器，纯旁听不回放。",
  ],
};
