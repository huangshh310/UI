import type { ComponentDoc } from "./registry.types";

export const MAIL_COMPOSE_DOC: ComponentDoc = {
  slug: "mail-compose",
  name: "Mail Compose",
  description:
    "智能体邮件撰写卡片：支持发件人与可编辑收件人芯片、卡片内联系人选择器与自定义邮箱添加、可编辑主题栏、着色 {变量} 胶囊与安全链接芯片、逐字流式拟稿、附件条、AI 拟稿与模型切换以及快捷发送。",
  category: "ai",
  registryName: "mail-compose",
  createdAt: "2026-12-24",
  usage: `import { MailCompose, type MailComposeData } from "@/components/ui/mail-compose";

export function Example({ data }: { data: MailComposeData }) {
  return (
    <MailCompose
      data={data}
      onSend={(draft, attachments) => {
        console.info(draft.subject, attachments.length);
      }}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "邮件草稿、变量胶囊与 AI 重新拟稿（默认）",
      description:
        "完整 7 行邮件草稿演示，内置紫/粉着色 {变量} 胶囊与预约链接芯片；支持直接点击正文编辑、增删收件人、切换写作模型、点击「AI 拟稿」逐字流式撰写，以及发送与舍弃。",
      file: "mail-compose/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 边框表面、+N 溢出收件人与提示栏",
      description:
        "展示 Classic 显式边框表面下超过 3 位收件人自动折叠为 +N 重叠头像芯片，并开启底部 onPrompt 指令栏按自然语言润色邮件。",
      file: "mail-compose/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 正常、加载、空态与错误重试",
      description: "通过 status 切换加载骨架、空态提示与带重试按钮的错误状态视图。",
      file: "mail-compose/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 外部触达负载适配与发送回执",
      description: "通过 adapter 将外部 CRM 邮件负载映射为 MailComposeData，并监听 onSend 回执。",
      file: "mail-compose/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data / adapter",
      type: "MailComposeData | TSource",
      defaultValue: "—",
      description:
        "邮件草稿数据 { from, to, contacts?, subject, body, models?, modelId?, activityText? }；配合 adapter 可直接适配外部业务对象。",
    },
    {
      name: "writing / speed / onWritten",
      type: "boolean / number / () => void",
      defaultValue: "false / 26 / —",
      description:
        "开启 writing 时逐字流式输出主题与正文并展示蓝色游标及底栏流光文案，流式完成后触发 onWritten。",
    },
    {
      name: "onChange / onRecipientsChange",
      type: "(draft) => void / (recipients) => void",
      defaultValue: "—",
      description:
        "修改主题、正文或收件人列表时触发，正文编辑失焦后自动将 {变量名} 还原为着色胶囊。",
    },
    {
      name: "onDraft / onPrompt / onModelChange",
      type: "(model?) => void / (prompt, model?) => void / (model) => void",
      defaultValue: "—",
      description: "点击「AI 拟稿」、提交可选指令栏或从底栏菜单切换写作模型时触发。",
    },
    {
      name: "onAttach / onSend / onDiscard",
      type: "(files) => void / (draft, files) => void / () => void",
      defaultValue: "—",
      description:
        "管理附件列表、点击「发送」（或 Meta+Enter / Ctrl+Enter）切为已发送态，或点击「舍弃」清空草稿。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "切换白底细边浅阴影卡片（clean）或显式边框卡片（classic）。",
    },
    {
      name: "status / error / onRetry",
      type: "DataStatus / ReactNode / () => void",
      defaultValue: "按数据推导",
      description: "接入 DataState 统一管理加载、空态与错误重试视图。",
    },
    {
      name: "labels",
      type: "Partial<MailComposeLabels>",
      defaultValue: "中文默认文案",
      description: "自定义全部标签、占位符、按钮文案与无障碍播报内容。",
    },
  ],
  accessibility: [
    "收件人芯片采用平级按钮结构（联系人详情按钮与移除按钮同级），杜绝交互元素嵌套；联系人浮层与选择器采用原生 <dialog open> 并在 Escape 或完成时归还焦点。",
    "正文编辑使用原生 <textarea aria-label='邮件正文'>；链接芯片仅放行 http:/https: 协议，自动拦截 javascript:/vbscript:/data: 危险外链。",
    "模型菜单实现 WAI-ARIA menu/menuitemradio 与方向键、Home/End、Escape 键盘导航；发送与舍弃通过原生 <output aria-live='polite'> 播报状态。",
    "流光文字、流式游标与像素点阵动效均严格遵循 prefers-reduced-motion 系统偏好。",
  ],
};
