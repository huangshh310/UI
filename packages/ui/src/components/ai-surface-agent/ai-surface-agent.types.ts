/**
 * AiSurfaceAgent 的公开类型定义：在核心语义视图协议之上预装智能体领域渲染器。
 */
import type { AiSurfaceLabels, AiSurfaceProps } from "../ai-surface/index.js";

/** AiSurfaceAgent 内部生成的全部文案（继承 AiSurfaceLabels） */
export interface AiSurfaceAgentLabels extends AiSurfaceLabels {
  /** 未提供节点标题时树形目录的无障碍名称 */
  treeAriaLabel: string;
  /** 未提供节点 placeholder 时组合框的默认占位文案 */
  comboboxPlaceholder: string;
  /** 未提供来源域名或外链不可用时的默认知识域标识 */
  localKnowledgeDomain: string;
}

export interface AiSurfaceAgentProps extends Omit<AiSurfaceProps, "labels"> {
  /** 覆盖组件与领域渲染器内部的默认文案 */
  labels?: Partial<AiSurfaceAgentLabels>;
}

export type AiAgentSurfaceProps = AiSurfaceAgentProps;
