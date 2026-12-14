/**
 * ConflictRadar 的类型定义：每个智能体一列、每个文件一行，重叠编辑即冲突。
 */
import type { ComponentProps, ReactNode } from "react";

/** 智能体运行状态 */
export type RadarAgentStatus = "running" | "done";

/** 一列智能体 */
export interface RadarAgent {
  id: string;
  name: string;
  /** 模型名，悬停卡片中与分支一起显示 */
  model?: string;
  /** 分支名 */
  branch?: string;
  /** 头像内容（图标或字母），缺省取名字首字母 */
  logo?: ReactNode;
  status?: RadarAgentStatus;
}

/** 一个智能体对某文件的一段编辑 */
export interface RadarEdit {
  agentId: string;
  /** 闭区间行号 [from, to] */
  lines: [number, number];
  /** 冲突时供人选择的一句话方案 */
  summary?: string;
  /** 仍在写入：条形扫光、状态显示 Writing… */
  active?: boolean;
}

/** 一行文件 */
export interface RadarFile {
  path: string;
  edits: RadarEdit[];
}

/** 文件行状态：存在重叠编辑为 conflict，选定方案后为 settled */
export type RadarFileState = "conflict" | "settled" | "clean";

export interface ConflictRadarProps extends Omit<ComponentProps<"section">, "title"> {
  agents: RadarAgent[];
  files: RadarFile[];
  /** 顶栏标题，默认 「Parallel work」 */
  title?: string;
  /** 受控的每文件选定方案：path -> agentId；缺省时组件自己记录 */
  resolved?: Record<string, string>;
  /** 选定某个方案时回调 */
  onResolve?: (path: string, agentId: string) => void;
  /** 点击 Merge 时回调；仅当全部冲突已选定且全部智能体 done 时可点 */
  onMerge?: () => void;
}
