/**
 * 跨框架控制件的 Shadow DOM 样式。
 * 颜色通过 CSS 自定义属性暴露，宿主应用可以覆盖 matt-ui Token。
 */
export const controlStyles = `
  :host {
    color: var(--matt-foreground, #171717);
    font-family: var(--matt-font-sans, system-ui, sans-serif);
  }
  .control {
    align-items: center;
    border: 1px solid var(--matt-border, #d4d4d4);
    border-radius: var(--matt-radius, 8px);
    box-sizing: border-box;
    display: inline-flex;
    font: inherit;
    gap: 8px;
    min-height: 38px;
    outline: none;
    transition: border-color 120ms ease, box-shadow 120ms ease, opacity 120ms ease;
  }
  .control:focus-visible {
    border-color: var(--matt-ring, #4f46e5);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--matt-ring, #4f46e5) 24%, transparent);
  }
  .control:disabled,
  .control[aria-disabled='true'] {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;
