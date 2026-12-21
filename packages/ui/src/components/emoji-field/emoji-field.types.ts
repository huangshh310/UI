/**
 * EmojiField 的公开类型定义：圆形可甩动球面表情与符号选择器。
 */
import type { ComponentProps, ReactNode, Ref } from "react";

export interface EmojiFieldGlyph {
  /** 唯一标识 */
  id: string;
  /** 表情或符号字符 */
  char: string;
  /** 展示名称 */
  name: string;
  /** 可选检索关键词 */
  keywords?: string[];
  /** 是否为单色字符（居中实心圆内自动反转前景色） */
  monochrome?: boolean;
}

export interface EmojiFieldGroup {
  /** 分组唯一标识 */
  id: string;
  /** 分组展示名称 */
  label: string;
  /** 该分组下的表情或符号条目 */
  items: EmojiFieldGlyph[];
}

export interface EmojiFieldData {
  /** 表情与符号分组数据 */
  groups: EmojiFieldGroup[];
  /** 初始消息草稿文本 */
  draft?: string;
  /** 初始定位的分组标识 */
  initialGroupId?: string;
  /** 初始居中的表情或符号标识 */
  initialGlyphId?: string;
}

export interface EmojiFieldLabels {
  /** 搜索输入框占位提示 */
  searchPlaceholder: string;
  /** 分组标签栏无障碍名称 */
  groupsAriaLabel: string;
  /** 球面画布的无障碍角色描述 */
  fieldRoleDescription: string;
  /** 球面画布无障碍说明模板 */
  fieldAriaLabel: (name: string, group: string) => string;
  /** 匹配数量格式化模板 */
  foundCount: (count: number) => string;
  /** 搜索无结果提示 */
  nothingFound: string;
  /** 空数据占位文案 */
  empty: string;
  /** 底部消息框占位提示 */
  messagePlaceholder: string;
  /** 底部消息框无障碍名称 */
  messageAriaLabel: string;
  /** 发送按钮文案 */
  send: string;
}

export interface EmojiFieldHandle {
  /** 平滑移动至指定分组中心 */
  focusGroup: (groupId: string) => void;
  /** 平滑移动至指定表情或符号 */
  focusGlyph: (glyphId: string) => void;
  /** 选取当前居中的表情或符号 */
  pickCentered: () => void;
  /** 设置当前消息草稿 */
  setDraft: (text: string) => void;
  /** 重置搜索、定位与草稿至初始状态 */
  reset: () => void;
}

export interface EmojiFieldProps extends Omit<ComponentProps<"div">, "children" | "onSelect"> {
  /** 聚合数据对象；与平铺属性同时传入时，平铺属性优先级更高 */
  data?: EmojiFieldData;
  /** 表情与符号分组数据列表 */
  groups?: EmojiFieldGroup[];
  /** 受控消息草稿文本 */
  draft?: string;
  /** 非受控初始消息草稿文本 */
  defaultDraft?: string;
  /** 初始定位的分组标识 */
  initialGroupId?: string;
  /** 初始居中的表情或符号标识 */
  initialGlyphId?: string;
  /** 是否展示顶部搜索栏 */
  showSearch?: boolean;
  /** 是否展示底部消息输入与飞入动效栏 */
  showComposer?: boolean;
  /** 球面画布高度（像素） */
  fieldHeight?: number;
  /** 禁用全部交互 */
  disabled?: boolean;
  /** 只读态：允许浏览与定位，阻止插入与发送 */
  readOnly?: boolean;
  /** 外部注入的错误提示 */
  error?: ReactNode;
  /** 覆盖组件内部文案 */
  labels?: Partial<EmojiFieldLabels>;
  /** 命令式控制句柄 */
  handleRef?: Ref<EmojiFieldHandle>;
  /** 选中并插入单个表情或符号时触发 */
  onPick?: (char: string, glyph: EmojiFieldGlyph, group: EmojiFieldGroup) => void;
  /** 居中吸附的表情或符号变化时触发 */
  onCenterChange?: (glyph: EmojiFieldGlyph, group: EmojiFieldGroup) => void;
  /** 草稿文本变更回调 */
  onDraftChange?: (draft: string) => void;
  /** 点击发送按钮时触发（发送后清空非受控草稿） */
  onSend?: (text: string) => void;
}
