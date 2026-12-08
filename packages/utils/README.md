# @matt-ui/utils

`matt-ui` 跨包共享的轻量纯工具函数包，不依赖 React 或任何具体组件。

## 导出

- `cn(...inputs)`：基于 `clsx` 与 `tailwind-merge` 的 Tailwind 类名合并函数。

> Registry 单文件源码分发时，`@matt-ui/utils` 导入会被自动改写为消费方项目中的 `@/lib/utils`。
