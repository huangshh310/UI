import { MessageActionsBasic } from "@/demos/message-actions/basic";
import { MessageActionsClassic } from "@/demos/message-actions/classic";
import type { ComponentDoc } from "./registry.types";

export const MESSAGE_ACTIONS_DOC: ComponentDoc = {
  slug: "message-actions",
  name: "Message Actions",
  category: "ai",
  registryName: "message-actions",
  createdAt: "2026-12-18",
  dependencies: ["lucide-react", "clsx", "tailwind-merge"],
  description:
    "位于 AI 回复下方的紧凑型消息操作栏：集成一键复制、重新生成与多版本切换器、按版本隔离的赞同/点踩及两段式原因反馈面板，以及带 4 柱均衡器动效的语音朗读切换；同时向后兼容原 Message 的 children 插槽用法。",
  usage: `import { MessageActions, MessageVersionText } from "@/components/ui/message-actions";
import { useState } from "react";

const drafts = [
  "2.4 版本新增共享工作区、同步耗时减半，并修复了 Windows 导出异常。",
  "共享工作区现已随 2.4 开放，同步耗时缩短 50%，并修复 Windows 导出失败问题。",
];

export function Demo() {
  const [version, setVersion] = useState(0);
  return (
    <div data-ui-message="">
      <MessageVersionText text={drafts[version]} versionKey={version} />
      <MessageActions
        versions={drafts}
        version={version}
        onVersionChange={setVersion}
        onRegenerate={() => setVersion((v) => (v + 1) % drafts.length)}
        onFeedback={(vote, detail) => console.log(vote, detail)}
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
      Demo: MessageActionsBasic,
    },
    {
      slug: "classic",
      name: "Classic 托盘风格与扩展插槽",
      description:
        '使用 surface="classic" 独立描边托盘与内嵌反馈子卡，搭配自定义反馈原因列表与 extraActions 插槽扩展额外动作按钮。',
      file: "message-actions/classic.tsx",
      Demo: MessageActionsClassic,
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
      name: "version / defaultVersion / onVersionChange",
      type: "number / number / (index: number) => void",
      defaultValue: "受控或非受控",
      description: "当前展示版本的索引（从 0 开始）及切换回调；各版本投票状态彼此独立。",
    },
    {
      name: "actions",
      type: 'readonly ("copy" | "regenerate" | "feedback" | "speak")[]',
      defaultValue: '["copy", "regenerate", "feedback", "speak"]',
      description: "声明要渲染的标准动作顺序，可按需裁剪或重排。",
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
      name: "onCopy / onRegenerate / regenerating",
      type: "(text) => void / () => void / boolean",
      defaultValue: "无 / 无 / false",
      description:
        "复制回调、重新生成回调与受控旋转态；未传 regenerating 时点击触发单圈顺时针旋转。",
    },
    {
      name: "onFeedback / reasons / feedbackTitle",
      type: "(vote, detail) => void / readonly MessageFeedbackReason[] / string",
      defaultValue: '无 / 5 项默认原因 / "哪里不够理想？"',
      description:
        "两段式反馈回调（点击赞/踩触发首次回调，提交原因触发第二次含 reasonId/customText 的回调），支持自定义原因芯片与 requiresInput 补充输入框。",
    },
    {
      name: "onSpeak / speaking / speakDuration",
      type: "(playing, text) => void / boolean / number",
      defaultValue: "无 / 非受控 / 按字数估算",
      description: "朗读开关回调、受控播放态与非受控模式下的自动停止时长（毫秒）。",
    },
    {
      name: "extraActions",
      type: "ReactNode",
      defaultValue: "无",
      description: "追加在标准动作末尾的自定义操作按钮插槽。",
    },
  ],
  accessibility: [
    '操作栏使用 role="group" 并带有可访问名称（默认「消息操作」），赞同、不满意、原因芯片与朗读按钮通过 aria-pressed 与 aria-expanded 暴露状态。',
    "点踩原因面板收起时设置 inert 属性阻止焦点落入隐藏控件；展开后按 Esc 或点击关闭按钮收起并将焦点精确归还点踩按钮。",
    '复制完成、重新生成、版本切换、投票、提交反馈与朗读切换均通过礼貌级 <output aria-live="polite"> 向读屏播报。',
    "所有悬停提示在粗指针触摸设备（pointer: coarse）上自动隐藏，按钮热区自动放大至 36px，全部动效受 prefers-reduced-motion 保护。",
  ],
};
