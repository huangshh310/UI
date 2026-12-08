# matt-ui 术语表（CONTEXT）

一套 React-first、兼具跨框架共享内核与源码分发能力的现代 UI 组件平台。本文件统一代码、规范文档与工程讨论中的核心术语。

## Design Token 与视觉体系

**Token**：
设计决策的具名取值，以 `--ui-*` CSS 变量形式存在，是组件取用颜色、尺寸、圆角、阴影、动效时长与层级的唯一来源。
_Avoid_：变量、样式常量

**语义色**：
按用途而非色相命名的颜色 Token（如 `primary`、`muted`、`success`、`warning`、`destructive`），取值随主题变化。
_Avoid_：调色板、色板

**表面（Surface）**：
承载内容的底色，例如 `background`、`card`、`popover`、`primary`。每个表面都有配对的前景。
_Avoid_：背景色

**前景（Foreground）**：
放置在某个表面上的文字与图标颜色，以 `-foreground` 结尾，必须与其表面成对使用。
_Avoid_：文字色

**信号色（signal）**：
全系统唯一高饱和强调色（深邃鸢尾紫 `#6547d4`），用于页面中最需被第一眼看到的核心操作。浅色与深色主题下取值保持一致。
_Avoid_：强调色、品牌色、accent

**accent**：
悬停、选中等交互反馈所用的柔和次级表面。
_Avoid_：强调色（会与信号色混淆）

**刻度（Scale）**：
不随主题变化的 Token 序列，涵盖间距、字体排印、圆角（`--ui-radius-*`）、阴影（`--ui-shadow-*`）、动效时长/缓动（`--ui-duration-*`、`--ui-ease-*`）与浮层层级（`--ui-z-*`）。
_Avoid_：尺寸表

**对比度基线（WCAG AA）**：
浅色与深色双主题下的硬性可访问性门槛：正文及徽章柔和底色上的前景对比度不低于 `4.5:1`，表单边界（`--ui-input`）与焦点环（`--ui-ring`）相对背景/卡片不低于 `3:1`。
_Avoid_：大概看得清

**主题（Theme）**：
一组语义色的完整取值集合（浅色默认，`.dark` 或 `[data-theme="dark"]` 切换为深色），可作用于整页，也可局部嵌套作用域。
_Avoid_：皮肤、配色方案

**双轨样式分发**：
两种并行的样式消费模式：① npm 消费者直接引入 `@matt-ui/ui/styles.css`（预编译静态 CSS，无需安装 Tailwind，不含 Preflight）；② Registry 源码消费者沿用宿主项目的 Tailwind v4 主题，仅自动注入宿主缺失的 `EXTRA_COLOR_TOKENS` 与刻度变量。
_Avoid_：两套样式

## 组件、目录与协议体系

**canonical React 实现**：
React 19 下的完整组件实现（位于 `@matt-ui/ui` 与 `@matt-ui/motion`），是视觉、行为、API、无障碍与源码分发的对照基准。
_Avoid_：React 版、主实现

**规格目录（Catalog / `UxElement`）**：
由结构化数据（`*.data.ts`）驱动的 480 个扩展交互组件集合，通过独立子入口 `@matt-ui/ui/catalog` 与 `@matt-ui/web-components/ux` 按需加载，避免拖累核心包体积。
_Avoid_：杂项组件、Demo 组件

**沙箱运行时（UX Runtime Sandbox）**：
`UxElement` / `MattUxElement` 挂载交互脚本时使用的隔离执行环境，统一追踪并在卸载时回收定时器、动画帧、Observer 与事件监听器，阻断卸挂载后的状态泄漏。
_Avoid_：脚本容器

**交互底座**：
为组件提供键盘导航、焦点管理、浮层与 ARIA 状态机的无样式库（P0 采用 `@base-ui/react`，其缺口采用精确锁版本的 `@ui-sdk/*`）。单个组件的交互行为只能来自一个交互底座。
_Avoid_：Headless 库、行为引擎

**公开入口**：
一个包对外承诺的导出集合，即 `package.json` 中 `exports` 声明的入口路径。入口之外的内部文件随时可能重构。
_Avoid_：主文件、barrel

**区块（Block）**：
由多个基础组件组合而成、可直接复用的完整页面功能片段（如 `DashboardShellBlock`、`AuthBlock`、`AiAgentCockpitBlock`），在 Registry 中标记为 `registry:block`。
_Avoid_：模板、页面

**AI Surface 协议**：
面向智能体的受限语义视图协议（见 `docs/specs/ai-surface-spec.md`）：Agent 只输出纯数据语义树（`SurfaceView`）与 JSON Schema，由 `rankWith` 优先级注册表映射为 React 组件，支持流式增量 `SurfacePatch`、纯文本降级与人机协同终结决议（`SurfaceAnswer`）。
_Avoid_：动态 JSX 生成、低代码协议

## 跨框架共享内核体系

**共享内核**：
`@matt-ui/web-components` 提供的零框架运行时依赖自定义元素实现，被 Vue、Svelte、Solid、Angular 与原生 Web 共同复用；存在内核仅代表共享行为，不自动等同于完整 parity。
_Avoid_：Web 版、通用组件

**支持分级（Kernel Support Level）**：
展示站与架构中对跨框架支持状态的严格三档分级：

- **`full-parity`**：通过 ADR-007 完整验收（SSR 视觉一致、Light DOM 接管、键盘/表单/ARIA 完整、计算样式对标 canonical React）；
- **`behavior-kernel`**：已共享行为内核与基础样式，尚未完成逐项视觉 parity 验收；
- **`react-only`**：当前仅提供 canonical React 实现。
  _Avoid_：全框架支持（笼统宣称）

**跨框架 parity**：
同一组件在各支持框架中具有一致的公开行为、视觉计算样式、可访问性语义、表单参与与完整 SSR 输出。缺少任意一项均不得标为 `full-parity`。
_Avoid_：能用、已适配

**完整 SSR 与 Light DOM 接管（Adoption）**：
服务端 HTML 在客户端 JS 运行前已包含语义结构与最终视觉样式；自定义元素升级后直接接管既有 Light DOM 节点，不销毁重建节点，不丢失焦点与输入值。
_Avoid_：服务端交互、同构行为

**Top Layer 浮层**：
基于浏览器原生 Popover Top Layer（`popover="manual"`）或原生 `<dialog>.showModal()` 渲染的弹层，不受祖先 `overflow: hidden` / `transform` / `backdrop-filter` 裁切或包含块偏移影响。
_Avoid_：高 z-index 弹窗

**框架适配层**：
把共享内核接入 React、Vue、Svelte、Solid、Angular 的薄入口（`@matt-ui/web-components/{react,vue,svelte,solid,angular}`），只负责 Node SSR 安全注册与框架模板/JSX 类型声明，不复制组件交互行为。
_Avoid_：框架实现、包装组件

## 分发与质量验证体系

**Registry**：
以 `registry.json` 与扁平化单文件 `registry/ui/*.tsx` 描述的源码分发协议，由 `pnpm registry:generate` 自动生成并经 `pnpm registry:validate` 校验。
_Avoid_：组件市场

**CLI（`@matt-ui/cli`）**：
官方源码安装工具，负责从远程或本地 Registry 递归复制组件源码、校验写入路径安全、注入缺失的主题 Token 并按 lockfile 精确版本安装依赖。
_Avoid_：脚手架（脚手架专指仓内 `pnpm component:new`）

**消费方验证夹具（Consumer Fixture）**：
独立于工作区的验证工程（`tests/consumer-fixture`），从本地打包 tarball 安装 `@matt-ui/ui` 与 `@matt-ui/motion` 并在无 Tailwind 环境中通过 Playwright 与 Axe 验证真实样式、双主题、焦点环与对比度。
_Avoid_：集成测试目录

**示例**：
一段可运行、可查看源码的组件交互场景（位于 `apps/docs/src/demos/`）。展示站的目录与详情页均直接读取示例文件作为源码单一事实源。
_Avoid_：demo、案例、标本
