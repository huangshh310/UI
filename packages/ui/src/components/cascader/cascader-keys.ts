/**
 * Cascader 的层级键盘导航：drill/columns 的进层出层键，tree 模式的 APG 树键。
 * 层级键是逻辑键而非物理键：RTL 下左右镜像；只在光标位于查询文本边缘时生效。
 */
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import type { CascaderRuntime } from "./cascader-runtime.js";

/** 书写方向判定：最近的 dir 属性优先，缺省 ltr */
export const isCascaderRtl = (element: Element): boolean => {
  const explicit = element.closest("[dir]")?.getAttribute("dir")?.toLowerCase();
  if (explicit === "rtl") return true;
  if (explicit === "ltr") return false;
  return document.documentElement.getAttribute("dir")?.toLowerCase() === "rtl";
};

interface CaretState {
  atStart: boolean;
  atEnd: boolean;
}

const caretState = (field: HTMLInputElement, queryLength: number): CaretState => ({
  atStart: field.selectionStart === 0 && field.selectionEnd === 0,
  atEnd: field.selectionStart === queryLength && field.selectionEnd === queryLength,
});

/** drill/columns 的层级键：前进键进分支，后退键或空查询退格回上层 */
const handleLevelKeys = <T>(
  event: ReactKeyboardEvent<HTMLInputElement>,
  runtime: CascaderRuntime<T>,
  caret: CaretState,
  forwardKey: string,
  backKey: string,
) => {
  if (event.key === forwardKey && caret.atEnd) {
    const highlighted = runtime.highlighted;
    if (highlighted && runtime.isBranch(highlighted)) {
      event.preventDefault();
      runtime.navigate(highlighted);
    }
    return;
  }
  const backspaceExit = event.key === "Backspace" && runtime.query.length === 0;
  const backKeyExit = event.key === backKey && caret.atStart;
  if ((backspaceExit || backKeyExit) && runtime.path.length > 0) {
    event.preventDefault();
    runtime.popLevel();
  }
};

/** 树模式的 APG 键：前进键展开或进入第一个子节点，后退键收起或移到父级 */
const handleTreeKeys = <T>(
  event: ReactKeyboardEvent<HTMLInputElement>,
  runtime: CascaderRuntime<T>,
  caret: CaretState,
  forwardKey: string,
  backKey: string,
) => {
  const forward = event.key === forwardKey;
  const backward = event.key === backKey;
  if ((!forward && !backward) || (forward ? !caret.atEnd : !caret.atStart)) return;
  const highlighted = runtime.highlighted;
  if (!highlighted) return;
  const rows = runtime.treeRows;
  const rowIndex = rows.findIndex((row) => row.node.value === highlighted.value);
  if (rowIndex < 0) return;
  const row = rows[rowIndex]!;

  if (forward) {
    treeForward(event, runtime, rows, row, rowIndex);
    return;
  }
  treeBackward(event, runtime, rows, row);
};

/** 树模式前进键：收起时展开；已展开则高亮移进第一个子节点（铺平序列中紧随父行） */
const treeForward = <T>(
  event: ReactKeyboardEvent<HTMLInputElement>,
  runtime: CascaderRuntime<T>,
  rows: CascaderRuntime<T>["treeRows"],
  row: CascaderRuntime<T>["treeRows"][number],
  rowIndex: number,
) => {
  if (!row.branch) return;
  event.preventDefault();
  if (!row.expanded) {
    runtime.navigate(row.node);
    return;
  }
  const child = rows[rowIndex + 1];
  if (child && child.depth === row.depth + 1) {
    moveHighlightTo(event.currentTarget, runtime, rowIndex + 1);
  }
};

/** 树模式后退键：展开的分支收起；否则高亮移回父级（合成方向键驱动，底座没有命令式 setter） */
const treeBackward = <T>(
  event: ReactKeyboardEvent<HTMLInputElement>,
  runtime: CascaderRuntime<T>,
  rows: CascaderRuntime<T>["treeRows"],
  row: CascaderRuntime<T>["treeRows"][number],
) => {
  if (row.branch && row.expanded) {
    event.preventDefault();
    runtime.toggleExpanded(row.node.value);
    return;
  }
  const parentValue = runtime.index.parentOf.get(row.node.value);
  if (!parentValue) return;
  const parentRow = rows.find((entry) => entry.node.value === parentValue);
  if (!parentRow) return;
  event.preventDefault();
  moveHighlightTo(event.currentTarget, runtime, rows.indexOf(parentRow));
};

/**
 * 通过合成方向键事件把高亮移动到目标行。
 * 高亮状态在 React 重渲染后才更新，同步循环里重读永远是陈旧值，
 * 所以一次性算好步数差量派发，不在循环里回头读状态。
 */
export const moveHighlightTo = <T>(
  field: HTMLInputElement,
  runtime: CascaderRuntime<T>,
  targetIndex: number,
) => {
  const rows = runtime.treeRows;
  const highlighted = runtime.highlighted;
  if (!highlighted) return;
  const current = rows.findIndex((row) => row.node.value === highlighted.value);
  if (current < 0) return;
  const delta = targetIndex - current;
  const key = delta > 0 ? "ArrowDown" : "ArrowUp";
  for (let step = 0; step < Math.abs(delta); step += 1) {
    field.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
  }
};

/** 搜索输入框的按键总入口 */
export const handleCascaderKeyDown = <T>(
  event: ReactKeyboardEvent<HTMLInputElement>,
  runtime: CascaderRuntime<T>,
) => {
  if (event.defaultPrevented) return;
  const field = event.currentTarget;
  const caret = caretState(field, runtime.query.length);
  // 输入框在 portal 里，closest("[dir]") 摸不到树外的 dir 上下文；根元素始终在树内
  const rtl = isCascaderRtl(runtime.rootRef?.current ?? field);
  const forwardKey = rtl ? "ArrowLeft" : "ArrowRight";
  const backKey = rtl ? "ArrowRight" : "ArrowLeft";

  if (runtime.mode === "tree") {
    handleTreeKeys(event, runtime, caret, forwardKey, backKey);
    return;
  }
  handleLevelKeys(event, runtime, caret, forwardKey, backKey);
};
