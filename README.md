# matt-ui

一套 React-first、具备跨框架 Web Components 共享内核与源码分发能力的现代 UI 组件平台：由 Design Token、React 组件库、动效包、跨框架内核、AI 语义协议与 CLI 工具链构成。

> 当前处于 v0 预发布阶段，各包已完成发布元数据与 Changesets 配置，尚未正式发布至 npm。

## 平台规模与现状

| 维度                          | 当前交付状态                                                                                                       |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| **Registry**                  | **621 个条目**（`608` 个 `registry:ui` + `13` 个 `registry:block`），全部通过自动化依赖与产物校验                  |
| **`@matt-ui/ui`**             | **109 个手写核心/AI/区块组件**（主入口） + **480 个规格交互组件**（`@matt-ui/ui/catalog` 独立子入口）              |
| **`@matt-ui/motion`**         | **32 个物理弹簧、拖拽与布局动效组件**（独立分包，不污染 `@matt-ui/ui` 体积）                                       |
| **`@matt-ui/web-components`** | **21 组核心 Light DOM 自定义元素**（含原生表单与 Top Layer 浮层） + **480 个按需 UX 元素**（`/ux`）                |
| **展示站**                    | Next.js App Router **628 页全量 SSG**（含目录、详情页、6 框架切换、命令面板、`/llms.txt`、`/ai-surface-spec.txt`） |

## 工作区包一览

| 包                        | 职责与公开入口                                                                                                 |
| ------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `@matt-ui/tokens`         | 纯 CSS Design Token（浅/深语义色、刻度与 Tailwind v4 `@theme` 映射），不依赖 React 与 Tailwind                 |
| `@matt-ui/utils`          | 跨包共享纯工具函数（`cn()`），零 React 依赖                                                                    |
| `@matt-ui/ui`             | Canonical React 19 组件库（主入口 `.`、规格目录 `./catalog`、单组件子路径 `./*`、无 Preflight `./styles.css`） |
| `@matt-ui/motion`         | 依赖 `motion` 的动效组件与交互区块，默认响应 `prefers-reduced-motion`                                          |
| `@matt-ui/web-components` | 零运行时依赖的跨框架 SSR-first Light DOM 内核，提供 `react`/`vue`/`svelte`/`solid`/`angular`/`ux` 子入口       |
| `@matt-ui/cli`            | 源码安装 CLI：路径安全校验、递归依赖解析、自动注入缺失主题 Token 与锁定精确 SemVer 依赖安装                    |

依赖方向：`tokens`、`utils` → `ui`、`motion`。`@matt-ui/ui` 严禁依赖 `motion`，也不引入重量级图表、地图或 3D 引擎。

## 安装与使用

### 方式一：源码分发（推荐，基于 `@matt-ui/cli`）

在 React 19 + Tailwind CSS v4 项目中运行：

```bash
pnpm dlx @matt-ui/cli add huangshh310/UI/button
```

CLI 会自动探测项目包管理器（向上识别 `pnpm-lock.yaml` / `yarn.lock` / `bun.lock*` / `package-lock.json`）与源码目录（`src/` 或无 `src/` App Router），复制组件源码并安装精确版本依赖，同时向项目样式表补充缺失的语义色与刻度 Token。

> `registry.json` 与 `registry/` 由 `pnpm registry:generate` 自动生成并经 `pnpm registry:validate` 校验，请勿手工编辑。

### 方式二：npm 包直引（零 Tailwind 要求）

```tsx
import { Button } from "@matt-ui/ui";
import "@matt-ui/ui/styles.css";

export const Example = () => <Button variant="signal">开始使用</Button>;
```

按需引入 480 个扩展规格目录组件时使用 `@matt-ui/ui/catalog` 子入口，避免增大常规页面打包体积。

### 方式三：跨框架 Web Components 内核

```ts
import "@matt-ui/web-components"; // 或 /react /vue /svelte /solid /angular
import "@matt-ui/web-components/styles.css";
```

详见 [`packages/web-components/README.md`](./packages/web-components/README.md) 与 [`docs/specs/cross-framework-kernel-spec.md`](./docs/specs/cross-framework-kernel-spec.md)。

## Design Token 与双主题

视觉方向为 **清透冷调岩板灰阶 + 鸢尾紫品牌主色（`#7a5ee4`）/ 深邃紫信号色（`#6547d4`）**：浅色与深色双主题均严格满足 WCAG AA（前景/表面及柔和徽章底色 `>= 4.5:1`，表单边界与焦点环 `>= 3:1`）。

所有变量以 `--ui-` 为前缀。默认浅色主题，在任意祖先节点添加 `.dark` 类或 `data-theme="dark"` 属性即可切换为深色（支持局部作用域嵌套）：

```css
/* 引入全部 --ui-* 变量与刻度 */
@import "@matt-ui/tokens";

/* Tailwind CSS v4 项目追加主题映射后即可使用 bg-primary、text-signal、z-(--ui-z-modal) 等工具类 */
@import "@matt-ui/tokens/tailwind.css";
```

## 本地开发与验证门禁

环境要求：**Node.js >= 22**、**pnpm 12**。

```bash
pnpm install                  # 安装依赖（严格遵循 catalog 与 7 天发布年龄策略）
pnpm build                    # 构建全部包、Storybook 与展示站（628 页 SSG）
pnpm test                     # 运行全工作区 Vitest 单元测试
pnpm typecheck                # TypeScript 7 全仓类型检查
pnpm lint                     # Oxlint 静态检查（含复杂度与 a11y 红线）
pnpm format:check             # Prettier 格式检查
pnpm ux:sync                  # 同步 480 个 UX 规格至 @matt-ui/web-components/src/ux
pnpm registry:generate        # 从组件源码重新生成 registry.json 与 registry/ui/*
pnpm registry:validate        # 校验全部 621 个 Registry 条目的依赖与产物
pnpm registry:check           # 生成 + 校验 + git diff 零变更核验
pnpm test:consumer            # 打包本地 tarball 装入无 Tailwind 消费方并跑 Playwright + Axe
pnpm test:registry            # 临时项目运行 @matt-ui/cli 安装 + tsc + Vite + 浏览器校验
pnpm --filter @matt-ui/web-components test:e2e  # 跨框架与 SSR 浏览器端到端测试
pnpm --filter @matt-ui/docs e2e                 # 展示站 324 项交互、视觉一致性与 Axe 端到端测试
pnpm component:new <名称>      # 生成新组件的源码、变体、测试、元数据与展示站骨架
pnpm site                     # 生产构建并启动展示站（http://localhost:3000）
pnpm dev                              # 自动构建展示站依赖并启动开发服务（http://localhost:3000）
pnpm --filter @matt-ui/storybook dev  # 启动 Storybook 工作台
```

所有外部依赖版本集中维护在 [`pnpm-workspace.yaml`](./pnpm-workspace.yaml) 的 `catalog` 中（`tests/consumer-fixture` 有意独立于工作区以模拟真实外部消费者）。

## 文档与规范索引

- [`AGENTS.md`](./AGENTS.md)：工程完成标准与协作约定
- [`CONTEXT.md`](./CONTEXT.md)：全仓统一术语表
- [`docs/specs/`](./docs/specs/README.md)：研发交付、Design Token、跨框架内核、Registry/CLI 与 AI Surface 正式规范
- [`docs/architecture/`](./docs/architecture/)：架构决策记录（ADR-001 至 ADR-007）
- 各包说明：[`tokens`](./packages/tokens/README.md) · [`utils`](./packages/utils/README.md) · [`ui`](./packages/ui/README.md) · [`motion`](./packages/motion/README.md) · [`web-components`](./packages/web-components/README.md) · [`cli`](./packages/cli/README.md)

## 许可证

[MIT](./LICENSE)
