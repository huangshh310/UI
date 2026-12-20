import type { ComponentDoc } from "./registry.types";

export const MESSAGE_ACTIONS_DOC: ComponentDoc = {
  slug: "message-actions",
  name: "Message Actions",
  category: "ai",
  registryName: "message-actions",
  createdAt: "2026-12-18",
  description:
    "位于 AI 回复下方的紧凑型消息操作栏：集成一键复制、重新生成与多版本切换器、按版本隔离的赞同/点踩及两段式原因反馈面板，以及带 4 柱均衡器动效的语音朗读切换；同时向后兼容原 Message 的 children 插槽用法。",
  usage: `import { MessageActions, MessageVersionText } from "@/components/ui/message-actions";
import { useState } from "react";

const drafts = [
  "2.4 版本新增共享工作区、同步耗时减半，并修复了 Windows 导出异常。",
  "共享工作区现已随 2.4 开放，同步耗时缩短 50%，并修复 Windows 导出失败问题。",
];

export function Demo({ sendFeedback, speak, stopSpeaking, speaking }: {
  sendFeedback: (vote: "up" | "down" | null, detail?: unknown) => void;
  speak: (text: string) => void;
  stopSpeaking: () => void;
  speaking: boolean;
}) {
  const [version, setVersion] = useState(0);
  return (
    <div data-ui-message="">
      <MessageVersionText text={drafts[version]} versionKey={version} />
      <MessageActions
        versions={drafts}
        version={version}
        onVersionChange={setVersion}
        onRegenerate={() => setVersion((v) => (v + 1) % drafts.length)}
        onFeedback={(vote, detail) => sendFeedback(vote, detail)}
        onSpeak={(playing, text) => (playing ? speak(text) : stopSpeaking())}
        speaking={speaking}
        labels={{ feedbackTitle: "这条回复哪里需要改进？" }}
      />
    </div>
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean 风格与完整交互闭环",
      description:
        "默认 Clean 静默模式：悬停或聚焦消息区显现操作条；点击重新生成追加候选版本并展开版本切换器，各版本投票状态独立隔离；点踩展开原因抽屉并支持补充自定义说明，朗读切换 4 柱均衡器。",
      file: "message-actions/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 托盘风格与扩展插槽",
      description:
        '使用 surface="classic" 独立描边托盘与内嵌反馈子卡，搭配自定义反馈原因列表与 extraActions 插槽扩展额外动作按钮。',
      file: "message-actions/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "text",
      type: "string",
      defaultValue: "无",
      description:
        "当前回复纯文本，用于复制与朗读回调；传入 versions 字符串数组时自动按当前版本取值。",
    },
    {
      name: "versions",
      type: "readonly string[] | number",
      defaultValue: "1",
      description: "候选回复版本数组或版本总数；长度大于 1 时在重新生成旁自动展开版本切换器。",
    },
    {
      name: "version",
      type: "number",
      defaultValue: "—",
      description: "受控当前版本索引（从 0 开始）；各版本投票状态彼此独立。",
    },
    {
      name: "defaultVersion",
      type: "number",
      defaultValue: "最新版本",
      description: "非受控初始版本索引。",
    },
    {
      name: "actions",
      type: 'readonly ("copy" | "regenerate" | "feedback" | "speak")[]',
      defaultValue: '["copy", "regenerate", "feedback", "speak"]',
      description: "声明标准动作顺序，可按需裁剪或重排；缺少对应回调的业务动作不渲染。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "Clean 无边框极简工具栏或 Classic 描边托盘与内嵌反馈卡预设。",
    },
    {
      name: "quiet",
      type: "boolean",
      defaultValue: "true",
      description:
        '静默显现模式：嵌套在带 data-ui-message 或 data-slot="message" 的宿主内时默认淡出，悬停、聚焦或有进行中动作时完全显现；触摸设备始终可见。',
    },
    {
      name: "regenerating",
      type: "boolean",
      defaultValue: "—",
      description: "受控重新生成进行中状态；未传时点击触发单圈旋转。",
    },
    {
      name: "vote",
      type: '"up" | "down" | null',
      defaultValue: "—",
      description: "受控当前版本的投票状态。",
    },
    {
      name: "defaultVote",
      type: '"up" | "down" | null',
      defaultValue: "null",
      description: "非受控初始版本的投票状态。",
    },
    {
      name: "reasons",
      type: "readonly MessageFeedbackReason[]",
      defaultValue: "内置 4 项原因",
      description: "点踩原因列表，requiresInput 项展开自由文本输入。",
    },
    {
      name: "speaking",
      type: "boolean",
      defaultValue: "—",
      description: "受控朗读状态；语音播放结束时由使用者置回 false。",
    },
    {
      name: "defaultSpeaking",
      type: "boolean",
      defaultValue: "false",
      description: "非受控初始朗读状态。",
    },
    {
      name: "labels",
      type: "Partial<MessageActionsLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖按钮、悬停提示、版本、反馈面板与读屏播报文案。",
    },
    {
      name: "onVersionChange",
      type: "(index: number) => void",
      defaultValue: "—",
      description: "切换版本时触发。",
    },
    {
      name: "onCopy",
      type: "(text: string) => void",
      defaultValue: "—",
      description: "复制后触发；写入剪贴板由组件完成。",
    },
    {
      name: "onRegenerate",
      type: "() => void",
      defaultValue: "—",
      description: "点击重新生成时触发；未提供时不渲染重新生成按钮。",
    },
    {
      name: "onVoteChange",
      type: '(vote: "up" | "down" | null, version: number) => void',
      defaultValue: "—",
      description: "投票变化时触发，携带所属版本索引。",
    },
    {
      name: "onFeedback",
      type: "(vote, detail?: MessageFeedbackDetail) => void",
      defaultValue: "—",
      description:
        "投票即时触发一次，提交原因后携 detail 再触发；未提供时不展开原因面板，与 onVoteChange 都未提供时不渲染赞踩按钮。",
    },
    {
      name: "onSpeak",
      type: "(speaking: boolean, text: string) => void",
      defaultValue: "—",
      description: "切换朗读时触发；未提供时不渲染朗读按钮。",
    },
    {
      name: "extraActions",
      type: "ReactNode",
      defaultValue: "无",
      description: "追加在标准动作末尾的自定义操作按钮插槽。",
    },
  ],
  accessibility: [
    '操作栏使用 role="group" 并带有可访问名称（默认「消息操作」，可经 labels.group 覆盖），赞同、不满意、原因芯片与朗读按钮通过 aria-pressed 与 aria-expanded 暴露状态。',
    "点踩原因面板收起时设置 inert 属性阻止焦点落入隐藏控件；展开后按 Esc 或点击关闭按钮收起并将焦点精确归还点踩按钮。",
    '复制完成、重新生成、版本切换、投票、提交反馈与朗读切换均通过礼貌级 <output aria-live="polite"> 向读屏播报。',
    "重新生成、赞踩与朗读入口只在提供对应回调时渲染，不以内部状态模拟成功。",
    "所有悬停提示在粗指针触摸设备（pointer: coarse）上自动隐藏，按钮热区自动放大至 36px，全部动效受 prefers-reduced-motion 保护。",
  ],
};
