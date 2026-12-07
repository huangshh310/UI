# @matt-ui/motion

`matt-ui` 中依赖 `motion` 的物理弹簧、拖拽与布局动效组件包。与 `@matt-ui/ui` 独立分发，仅使用基础组件的项目无需安装 `motion`。

## 安装与引入

```bash
pnpm add @matt-ui/motion motion react react-dom
```

```tsx
import "@matt-ui/motion/styles.css";
import { MagneticButton, MorphingButton, StretchSwitch } from "@matt-ui/motion";
```

所有动效组件默认响应 `prefers-reduced-motion: reduce`。
