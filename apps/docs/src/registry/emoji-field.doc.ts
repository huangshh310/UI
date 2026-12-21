/**
 * EmojiField 的文档数据。
 */
import type { ComponentDoc } from "./registry.types";

export const EMOJI_FIELD_DOC: ComponentDoc = {
  slug: "emoji-field",
  name: "Emoji Field",
  description:
    "圆形可拖拽惯性球面表情与符号选择器：无固定网格，六边形蜂窝排布与径向鱼眼放大，居中吸附高亮，点击后表情沿弧线飞入底部消息输入框。",
  category: "forms",
  registryName: "emoji-field",
  createdAt: "2026-12-21",
  usage: `import { EmojiField, type EmojiFieldGroup } from "@/components/ui/emoji-field";

const groups: EmojiFieldGroup[] = [
  {
    id: "smileys",
    label: "表情",
    items: [
      { id: "hot", char: "🥵", name: "发烫笑脸", keywords: ["hot"] },
      { id: "fire", char: "🔥", name: "火焰", keywords: ["fire"] },
    ],
  },
];

export function Demo() {
  return (
    <EmojiField
      groups={groups}
      defaultDraft="Ship it "
      onPick={(char) => console.log("picked", char)}
      onSend={(text) => console.log("sent", text)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "球面惯性选区与消息飞入输入框",
      description:
        "六大分组（表情、自然、物品、符号、箭头、数学）分布在同一六边形球面上，支持拖拽甩动惯性吸附、实时关键词搜索、方向键切换与表情弧线飞入底部消息框。",
      file: "emoji-field/basic.tsx",
    },
    {
      slug: "standalone",
      name: "独立选区模式（外部状态联动）",
      description:
        "关闭内置消息栏（showComposer=false），通过 onPick 将选中的表情或单色符号回传给业务侧容器。",
      file: "emoji-field/standalone.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "groups / data",
      type: "EmojiFieldGroup[] / EmojiFieldData",
      defaultValue: "[]",
      description: "表情与符号分组数据，支持平铺 groups 或聚合 data 对象注入。",
    },
    {
      name: "draft / defaultDraft",
      type: "string",
      defaultValue: '""',
      description: "受控或非受控的底部消息草稿文本。",
    },
    {
      name: "initialGroupId / initialGlyphId",
      type: "string",
      defaultValue: "首组首项",
      description: "初始居中定位的分组或单个表情标识。",
    },
    {
      name: "showSearch / showComposer / fieldHeight",
      type: "boolean / boolean / number",
      defaultValue: "true / true / 340",
      description: "控制顶部搜索栏、底部消息输入栏显隐及球面画布高度（像素）。",
    },
    {
      name: "onPick / onCenterChange / onDraftChange / onSend",
      type: "回调函数",
      defaultValue: "—",
      description: "分别在点选插入、居中项切换、草稿编辑及点击发送时触发。",
    },
    {
      name: "handleRef",
      type: "Ref<EmojiFieldHandle>",
      defaultValue: "—",
      description: "命令式句柄，提供 focusGroup、focusGlyph、pickCentered、setDraft 与 reset。",
    },
    {
      name: "disabled / readOnly / error / labels",
      type: "boolean / boolean / ReactNode / Partial<EmojiFieldLabels>",
      defaultValue: "false / false / — / 中文默认文案",
      description: "支持禁用态、只读态、错误提示及全部内部文案与无障碍标签覆盖。",
    },
  ],
  accessibility: [
    "球面画布容器声明 role=application、aria-roledescription 及动态 aria-label，聚焦后支持方向键（↑↓←→）在六边形邻域移动居中项，按 Enter 或 Space 插入当前项。",
    "分组切换栏采用 role=tablist 与 role=tab，搜索匹配计数与居中项名称区域声明 aria-live=polite。",
    "遵循 prefers-reduced-motion：减少动态偏好下取消惯性滑动与弧线飞入动画，改为即时定位与插入。",
  ],
};
