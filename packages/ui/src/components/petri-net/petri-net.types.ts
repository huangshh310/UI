import type { ComponentProps } from "react";

interface PetriNode {
  id: string;
  label: string;
  /** 网格坐标允许小数。 */
  col: number;
  row: number;
}

export interface PetriPlace extends PetriNode {
  tokens?: number;
  kind?: "end";
}

export interface PetriTransition extends PetriNode {
  /** 每条输入弧消耗一枚令牌。 */
  inputs: readonly string[];
  /** 完成后向每条输出弧交付一枚令牌。 */
  outputs: readonly string[];
  agent?: { id: string; name: string; color?: string };
  person?: { name: string; photo?: string };
}

export interface PetriNetProps extends Omit<ComponentProps<"section">, "children"> {
  name: string;
  places: readonly PetriPlace[];
  transitions: readonly PetriTransition[];
  /** 自动触发顺序，嵌套数组表示并行组。省略时手动触发。 */
  run?: readonly (string | readonly string[])[];
  /** 自动演示结束后重新开始，默认开启。 */
  loop?: boolean;
  /** 收取、交付令牌各需的毫秒数，默认 650，工作阶段耗时为两倍。 */
  pace?: number;
  /** 成功取得输入令牌时调用。 */
  onFire?: (transitionId: string) => void;
  surface?: "clean" | "classic";
}
