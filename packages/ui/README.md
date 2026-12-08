# @matt-ui/ui

`matt-ui` 的 canonical React 19 组件库，包含 **109 个手写核心/AI/区块组件** 与 **480 个按需规格交互组件**，零 `motion` 依赖。

> 当前处于预发布阶段，尚未正式发布至 npm。

## 公开入口

| 入口路径                  | 内容与适用场景                                                           |
| ------------------------- | ------------------------------------------------------------------------ |
| `@matt-ui/ui`             | 109 个核心基础原语、数据表、浮层、AI 对话与智能体协议组件、13 个页面区块 |
| `@matt-ui/ui/catalog`     | 480 个规格交互目录组件（`UxElement` 驱动），独立子入口避免增大主包体积   |
| `@matt-ui/ui/<component>` | 按单组件子路径精准导入（如 `@matt-ui/ui/button`）                        |
| `@matt-ui/ui/styles.css`  | 预编译样式与完整 Design Token（不含 Preflight，无需消费方安装 Tailwind） |

## 快速使用

```tsx
import { Button, Dialog, Tabs } from "@matt-ui/ui";
import "@matt-ui/ui/styles.css";

export const Example = () => <Button variant="signal">立即发布</Button>;
```

按需引入扩展规格组件：

```tsx
import { LiquidGlassButton } from "@matt-ui/ui/catalog";
```

- **双主题切换**：默认浅色主题，在任意祖先节点添加 `.dark` 类或 `data-theme="dark"` 属性即可切换为深色，支持整页或局部作用域。
- **RSC 兼容**：所有交互组件均携带 `"use client"` 指令，可直接在 React Server Components 中引用；使用纯客户端 Vite 打包时日志中关于 `"use client"` 的忽略提示不影响运行。
- **React 19 契约**：全部公开组件通过 `ComponentProps<...>` 透传 `ref` 与原生属性；所有浮层层级由 `--ui-z-*` 控制，动效响应 `prefers-reduced-motion`。

## AI Surface 语义协议组件

`@matt-ui/ui` 内置 `AiSurface`（轻量协议渲染内核、`rankWith` 优先级注册表、`applySurfacePatch`、`renderSurfaceText`）与 `AiAgentSurface`（高阶领域渲染扩展），完整协议见 [`docs/specs/ai-surface-spec.md`](../../docs/specs/ai-surface-spec.md)。

## 规范组件示例：Button

`Button` 基于原生 `<button>` 并透传全部原生属性与 `ref`：

| 属性      | 类型                                                                                      | 默认值      | 说明                             |
| --------- | ----------------------------------------------------------------------------------------- | ----------- | -------------------------------- |
| `variant` | `"primary" \| "secondary" \| "outline" \| "ghost" \| "destructive" \| "link" \| "signal"` | `"primary"` | 视觉变体                         |
| `size`    | `"sm" \| "md" \| "lg" \| "icon"`                                                          | `"md"`      | 尺寸；`icon` 为纯图标方形按钮    |
| `radius`  | `"default" \| "pill"`                                                                     | `"default"` | 圆角形态                         |
| `loading` | `boolean`                                                                                 | `false`     | 加载态（保留焦点，拦截重复触发） |
| `type`    | `"button" \| "submit" \| "reset"`                                                         | `"button"`  | 默认 `"button"`，避免表单误提交  |

- `signal` 使用全系统统一的深邃紫信号色（`--ui-signal`），每屏建议仅用于最核心的单一主操作。
- `loading` 时设置 `aria-busy="true"` 与 `aria-disabled="true"`，阻断指针、Enter 与 Space 触发，同时保持键盘焦点不丢失；`prefers-reduced-motion: reduce` 时加载指示器停止旋转。
- `size="icon"` 无可见文字时必须提供 `aria-label`。
