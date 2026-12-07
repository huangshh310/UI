# @matt-ui/utils

`matt-ui` 跨包共享的纯工具函数，不依赖 React 或任何具体组件。

## 导出

- `cn(...inputs)`：基于 `clsx` 与 `tailwind-merge` 的类名合并函数。
- `toSafeExternalUrl(raw)`：外链安全协议校验，拦截 `javascript:`、`vbscript:` 与危险 `data:` URI。
