/**
 * 命令面板条目的类型与纯文本匹配工具（零组件引用，可安全用于客户端）。
 */
export interface CommandItem {
  id: string;
  label: string;
  /** 右侧的分组标注 */
  group: string;
  href: string;
  /** 参与搜索的文本 */
  keywords: string;
}

/** 条目是否匹配关键字；关键字为空时全部匹配 */
export const matchesCommand = ({ keywords }: CommandItem, query: string): boolean =>
  keywords.toLowerCase().includes(query.trim().toLowerCase());
