/** matt-cascader 的键盘决策：把按键 + 光标/路径上下文解析成语义动作，方向键按书写方向镜像。 */

export type CascaderKeyAction = "drill" | "pop" | "commit" | "close" | null;

export interface CascaderKeyContext {
  key: string;
  isComposing: boolean;
  caretAtStart: boolean;
  caretAtEnd: boolean;
  queryEmpty: boolean;
  pathDepth: number;
  activeBranch: boolean;
  rtl: boolean;
}

/** forward 方向键（RTL 镜像）在光标位于行尾时下钻高亮分支 */
const drillAction = (context: CascaderKeyContext, forwardKey: string): CascaderKeyAction =>
  context.key === forwardKey && context.caretAtEnd && context.activeBranch ? "drill" : null;

/** back 方向键（光标在行首）或空查询 Backspace 退回父层 */
const popAction = (context: CascaderKeyContext, backKey: string): CascaderKeyAction => {
  const backArrow = context.key === backKey && context.caretAtStart;
  const backspace = context.key === "Backspace" && context.queryEmpty;
  return (backArrow || backspace) && context.pathDepth > 0 ? "pop" : null;
};

const commitAction = (context: CascaderKeyContext): CascaderKeyAction =>
  context.key === "Enter" && !context.isComposing ? "commit" : null;

/** 各键族互斥，按优先级取第一个命中的语义动作 */
export const resolveCascaderKeyAction = (context: CascaderKeyContext): CascaderKeyAction => {
  if (context.key === "Escape") return "close";
  const forwardKey = context.rtl ? "ArrowLeft" : "ArrowRight";
  const backKey = context.rtl ? "ArrowRight" : "ArrowLeft";
  return drillAction(context, forwardKey) ?? popAction(context, backKey) ?? commitAction(context);
};
