# @matt-ui/tokens

`matt-ui` 的纯 CSS Design Token 体系，不依赖 React 或 Tailwind CSS。

## 包含内容

- `src/themes/light.css` / `src/themes/dark.css`：浅色与深色语义色（满足 WCAG AA 4.5:1 前景对比度与 >= 3:1 表单边界/焦点环对比度）。
- `src/scales/`：字体、字号、圆角、阴影、动效时长/缓动（含 `prefers-reduced-motion: reduce` 自动归零）与 `--ui-z-*` 层级刻度。
- `src/tailwind.css`：Tailwind CSS v4 `@theme inline` 主题映射。

## 使用方式

```css
@import "@matt-ui/tokens";
/* 使用 Tailwind v4 时追加： */
@import "@matt-ui/tokens/tailwind.css";
```
