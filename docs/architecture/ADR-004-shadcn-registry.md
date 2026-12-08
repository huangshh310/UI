# ADR-004：通过远程 Registry 与第一方 CLI 分发组件源码

- 状态：**已采纳并演进至第一方 `@matt-ui/cli`**（2026-11-22 决策；2026-12-07 更新）
- 日期：2026-11-22（最近更新：2026-12-07）
- 关联：[`docs/specs/registry-and-cli-spec.md`](../specs/registry-and-cli-spec.md)、[`docs/specs/design-tokens-spec.md`](../specs/design-tokens-spec.md)

## 背景

除 npm 包安装外，现代组件库需要支持「源码所有权」分发模式：使用者运行一条 CLI 命令即可将组件的 TypeScript 单文件源码复制进自己的项目，直接沿用宿主主题并可自由定制。

## 决策

把仓库本身作为远程源码 Registry，并配套提供第一方 [`@matt-ui/cli`](../../packages/cli/README.md) 安装工具（npm 包与源码分发两条途径长期并存）：

1. **统一入口命令**：仓库根目录的 `registry.json` 描述全部 **621 个条目**（`608` 个 `registry:ui` + `13` 个 `registry:block`），使用者通过 `pnpm dlx @matt-ui/cli add huangshh310/UI/<组件名>` 安装。
2. **单一源码来源与单文件扁平化**：组件只在 `packages/ui` 与 `packages/motion` 中维护一次，全部 Registry 产物由 `pnpm registry:generate` 自动生成（`scripts/registry/flatten.mjs`）：
   - 按 `variants (0) → types (1) → 内部模块 (2) → 主实现 (3)` 合并为单文件 `registry/ui/<名称>.tsx`；
   - 自动改写 `@matt-ui/utils` → `@/lib/utils`，兄弟组件导入 → `@/components/ui/<sibling>` 并自动登记 `registryDependencies`；
   - 外部 npm 依赖从仓库 lockfile catalog 强解析为精确 SemVer，缺版本直接构建失败，禁止隐式安装 `latest`。
3. **双轨主题融合**：组件优先沿用消费方项目的标准 Tailwind v4 语义色；仅随组件注入宿主主题缺失的扩展语义色（`EXTRA_COLOR_TOKENS`，含 `signal`、`success`、`warning`、`info`、`destructive-foreground` 等）以及 `--ui-duration-*`、`--ui-radius-*`、`--ui-z-*` 刻度，取值全部读取自 `packages/tokens/src/`。
4. **CLI 安全边界**：`@matt-ui/cli` 强制校验组件/包名白名单、工作区路径边界与软链防逃逸、默认保护既有文件（需显式 `--overwrite`）、零 shell 字符串拼接调用包管理器，并支持 Monorepo 向上探测锁文件与无 `src/` 目录结构。

## 验证

- `pnpm registry:validate` 校验全部 621 个条目的依赖闭环、精确版本与改写产物。
- `pnpm registry:check` 在 CI 中保证 `registry.json` 与 `registry/ui/*` 与组件源码 100% 幂等同步。
- `pnpm test:registry` 在全新临时 Vite + React 19 + Tailwind v4 项目中运行 `@matt-ui/cli` 真实安装 `button`、`badge`、`tabs`、`dialog`，完成 `tsc`、`vite build` 与 Chromium 浏览器端到端校验（信号色、加载态、Tabs 切换、Dialog `--ui-z-modal` 层级与 Escape 关闭）。

## 后续影响

- 进入 Registry 的组件目录必须包含 `<名称>.meta.json`、`*.types.ts` 与 `*.variants.ts`。
- 新增超出标准消费方主题的语义色必须登记在 `scripts/registry/constants.mjs` 的 `EXTRA_COLOR_TOKENS`。
- 完整协议与 CLI 安全规范见 [`docs/specs/registry-and-cli-spec.md`](../specs/registry-and-cli-spec.md)。
