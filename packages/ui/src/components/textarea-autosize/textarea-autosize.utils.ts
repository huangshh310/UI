/**
 * TextareaAutosize 的高度计算工具。
 * 行高、上下内边距与边框共同决定 minRows / maxRows 对应的像素高度。
 */

const px = (value: string) => {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

/** 读取一行文本的像素高度；浏览器返回 normal 时按 font-size 的 1.2 倍估算。 */
export const measureLineHeight = (el: HTMLTextAreaElement) => {
  const style = window.getComputedStyle(el);
  const explicit = Number.parseFloat(style.lineHeight);
  if (Number.isFinite(explicit)) return explicit;
  return px(style.fontSize) * 1.2 || 20;
};

/** 计算当前内容在给定行数限制下应使用的高度与是否溢出。 */
export const resolveAutosizeHeight = (
  el: HTMLTextAreaElement,
  minRows: number,
  maxRows?: number,
) => {
  const style = window.getComputedStyle(el);
  const lineHeight = measureLineHeight(el);
  const verticalPadding = px(style.paddingTop) + px(style.paddingBottom);
  const verticalBorder = px(style.borderTopWidth) + px(style.borderBottomWidth);
  const contentHeight = el.scrollHeight + verticalBorder;
  const minHeight = minRows * lineHeight + verticalPadding + verticalBorder;
  const maxHeight = maxRows ? maxRows * lineHeight + verticalPadding + verticalBorder : Infinity;
  const height = Math.min(Math.max(contentHeight, minHeight), maxHeight);

  return {
    height,
    overflowed: contentHeight > maxHeight,
  };
};
