# matt-ui

React-first、支持多框架共享内核与源码分发的现代 UI 组件平台（pnpm + Turborepo 工作区）。术语定义见 [CONTEXT.md](./CONTEXT.md)，研发与协议规范见 [docs/specs/](./docs/specs/README.md)，架构决策见 [docs/architecture/](./docs/architecture/)。

## 完成标准

改动后按影响范围依次运行，全部通过才算完成：

```bash
pnpm lint && pnpm format:check && pnpm typecheck && pnpm test && pnpm build
```

按改动范围追加对应门禁：

- 改动了 `packages/ui`、`packages/motion` 或 `packages/screens` 组件/模板时：运行 `pnpm registry:generate && pnpm registry:validate && pnpm test:consumer && pnpm test:registry`；若改动了 `*.data.ts` 规格数据，先运行 `pnpm ux:sync`。
- 改动了 `packages/web-components` 时：运行 `pnpm --filter @matt-ui/web-components test:e2e`。
- 改动了 `apps/docs` 或 `docs/specs/ai-surface-spec.md` 时：运行 `pnpm --filter @matt-ui/docs e2e`。
- 提交前确认生成物与源码同步：`pnpm registry:check` 零 diff 通过。

## 工程与架构约定

这些约定无法从配置文件中直接看出，需在所有任务中严格遵守：

### 模块、依赖与供应链

- `packages/*` 内的相对导入必须写 `.js` 扩展名（`import { cn } from "./cn.js"`），目标是 `.ts` 或 `.tsx` 时也一样；`apps/docs` 使用 Next/Turbopack resolver，优先使用 `@/` alias，确需相对导入时跟随该应用现有的 extensionless 写法。
- 依赖版本只写在 `pnpm-workspace.yaml` 的 `catalog` 中，`package.json` 里写 `catalog:`。新增依赖用 `pnpm add`（写入 catalog）；依赖已在 catalog 中时，直接在 `package.json` 里加一行 `catalog:` 再 `pnpm install`。
- 依赖版本交给发布年龄策略（`minimumReleaseAge: 10080`）选择；安装被策略拦截时停下来询问用户。
- 依赖带安装脚本时，在 `pnpm-workspace.yaml` 的 `allowBuilds` 中逐个表态并写明理由。
- `packages/ui` 不得依赖 `motion`；需要弹簧物理、拖拽或布局动画的组件放在 `packages/motion`；全部整页应用外壳与页面模板（`app-shell-*` 与 `*-screen`）放在顶层包 `packages/screens`（`@matt-ui/screens`），可同时通过 `@matt-ui/ui/<name>` 与 `@matt-ui/motion/<name>` 复用组件库内全部组件。
- 包入口体积边界：`@matt-ui/ui` 主入口承载 109 个核心/AI/区块组件，479 个规格目录组件通过 `@matt-ui/ui/catalog` 独立子入口提供；`@matt-ui/web-components` 主入口注册 24 组核心自定义元素，479 个规格元素通过 `@matt-ui/web-components/ux` 按需注册。

### 组件目录、类型与样式

- 每个组件一个目录（`packages/ui/src/components/<name>/`、`packages/motion/src/components/<name>/` 或 `packages/screens/src/components/<name>/`），公开类型放在 `*.types.ts`，样式定义放在 `*.variants.ts`（禁止使用 `*.styles.ts`）。
- 新组件用 `pnpm component:new <名称>` 起步，它会创建源码、测试、变体、Registry 元数据、展示站示例与文档数据的起始文件。
- 公开组件 Props 遵循 React 19 契约，基于 `ComponentProps<...>` 透传 `ref` 与原生属性（禁止沿用会丢失 `ref` 的旧式 `HTMLAttributes`）。
- Tailwind 靠扫描源码文本生成样式：类名必须写成完整的静态字面量，不能用模板字符串拼接变体前缀。
- 组件只使用 `--ui-*` Token 对应的工具类；颜色、圆角、阴影、动效时长（`--ui-duration-*`）与层级（`--ui-z-*`）字面量集中在 `packages/tokens`。
- 组件独立样式（`styles.css`）不含 Tailwind Preflight，必须显式声明盒模型、边框与按钮/表单重置。
- 修改 `packages/tokens/src/themes/` 的色值后，必须核对浅色与深色下每组前景/表面及柔和徽章底色的对比度不低于 `4.5:1`，`input` 与 `ring` 对背景/卡片不低于 `3:1`；禁止在已达标辅助文字上叠加低不透明度使其跌破 `4.5:1`。

### 交互底座、无障碍与安全

- 一个组件的交互行为只来自一个交互底座，底座类型留在组件实现文件内部，不得经公开入口 re-export。
- `@ui-sdk/*` 版本精确锁定，仅用于 `@base-ui/react` 未覆盖的复杂行为原语（`Tree`、`ReorderList`、`CommandMenu`、`ResizablePanels`、`TriggerMenu`、`TokenInput`、`Waterfall`、`ColorPicker`）；其余交互组件使用 `@base-ui/react`（ADR-001），原生语义元素够用时两者都不用。
- 无障碍是硬性功能要求：遵循 `prefers-reduced-motion`；纯滚动容器必须可键盘聚焦（`tabIndex={0}` + 焦点环）；多实例页面上的地标（`<nav>` / `Breadcrumb`）必须使用 `useId()` 保持唯一名称；`Accordion` 面板遵循 WAI-ARIA APG 避免地标泛滥。
- 安全底线：外链必须校验协议白名单（仅允许 `http:` / `https:`，拦截 `javascript:` / `vbscript:` / 危险 `data:`）；禁止 `eval` / `Function` 动态执行；正则校验必须限制输入长度并捕获非法模式防止 ReDoS；字典/校验对象使用 `Object.hasOwn` / `Object.create(null)` 防止原型污染。

### 测试、Registry、展示站与跨框架

- 测试先于实现编写，只在包的公开入口上断言行为。组件行为契约用 Vitest 验证；无 Tailwind 消费方样式、双主题、焦点环与 WCAG 对比度在 `tests/consumer-fixture` 验证。
- Stories 与消费方验证项目只从 `@matt-ui/ui` / `@matt-ui/motion` 公开入口引入组件，改了组件源码要先重新构建才能看到变化。
- 组件之间复用时从兄弟目录出口引入（`../button/index.js`），Registry 生成器会自动登记条目依赖；单文件扁平化规则与安全约束见 [docs/specs/registry-and-cli-spec.md](./docs/specs/registry-and-cli-spec.md)。
- `registry.json` 与 `registry/` 是生成物，只能通过 `pnpm registry:generate` 更新；组件目录包含 `<名称>.meta.json` 才会进入 Registry。
- 通过 Registry 分发的组件运行在使用者自己的主题里：只使用标准消费方主题颜色名，额外语义色统一登记到 `scripts/registry/constants.mjs` 的 `EXTRA_COLOR_TOKENS`。
- `@matt-ui/cli` 仅提供 `add`，必须校验工作区写入边界与软链逃逸，Registry 依赖必须携带 lockfile catalog 中验证过的精确版本，禁止隐式安装 `latest`。
- `packages/web-components` 是跨框架 Light DOM SSR-first 行为内核（规范见 [docs/specs/cross-framework-kernel-spec.md](./docs/specs/cross-framework-kernel-spec.md)）：所有自定义元素继承 Node SSR 安全的 `SafeHTMLElement`，表单控件支持原生 `FormData` 与 `form.reset()`，React/Vue/Svelte/Solid/Angular 入口只负责注册与类型适配，不复制交互行为。
- 展示站展示的源码直接读自示例文件与生成的 Registry 文件，遵循本项目高密度目录设计，不复制外部站点源码或第三方品牌词。

### 协作与发布

- 交互底座对比用例保留在 `poc/interaction-engine/`，运行方式见该目录 README。
- 版本变更通过 Changesets（`.changeset/`）记录；npm 发布与生产部署需要用户逐次批准。
- 注释、提交说明与文档使用简体中文。
