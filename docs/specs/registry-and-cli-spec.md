# Registry 协议、源码分发与 CLI 安全规范（Registry & CLI Spec v1.0）

> **状态**：正式规范（v1.0）  
> **参考实现**：`scripts/generate-registry.mjs`、`scripts/validate-registry.mjs`、`scripts/registry/`、`packages/cli/`  
> **关联 ADR**：[ADR-004](../architecture/ADR-004-shadcn-registry.md)

---

## 1. Registry 单一事实源与准入条件

`registry.json` 与 `registry/ui/*.tsx` 为**纯生成产物**，`MUST NOT` 手工编辑，唯一生成入口为 `pnpm registry:generate`。

1. **准入条件**：位于 `packages/ui/src/components/<name>/` 或 `packages/motion/src/components/<name>/` 下且包含 `<name>.meta.json` 的目录进入 Registry。
2. **条目类型**：
   - `registry:ui`：原子、组合与规格目录组件（当前 608 项）；
   - `registry:block`：由多个基础组件组合而成的完整页面区块（当前 13 项）。
3. **零外部品牌词**：`registry.json` 与 `registry/ui/*.tsx` 严禁包含第三方组件库或外部商业模型品牌词。

---

## 2. 单文件扁平化算法（`scripts/registry/flatten.mjs`）

为了让消费者通过单文件直观拥有组件源码，生成器将组件目录内的源码文件按确定顺序合并为 `registry/ui/<name>.tsx`：

1. **固定合并优先级（Rank）**：
   - `rank 0`：`<name>.variants.ts`（样式变体与静态常量）
   - `rank 1`：`<name>.types.ts`（全部对外公开类型）
   - `rank 2`：目录内其余内部子模块（按文件名字母序排列，合并时自动剥离行首 `export ` 与同目录内部 `export { ... } from "./..."` re-export）
   - `rank 3`：`<name>.tsx`（对外组件与函数主入口）
2. **导入合并与改写**：
   - 同模块的值导入与 `import type` 合并去重，防止重复标识符语法错误；
   - `"use client"` 自动提升至合并文件首行且仅保留一份；
   - `@matt-ui/utils` 改写为 `@/lib/utils`；
   - 兄弟组件导入（`../<sibling>/index.js`）改写为 `@/components/ui/<sibling>`，并自动登记至条目 `registryDependencies`（格式：`huangshh310/UI/<sibling>`）。
3. **精确版本强锁定**：
   - 所有外部 npm 依赖从仓库 `pnpm-lock.yaml` / `pnpm-workspace.yaml` 的 `catalog` 解析为精确 SemVer（如 `@base-ui/react@1.9.0`）；
   - **缺失版本必须硬失败（`throw`）**，严禁静默回退为无版本裸包名或 `latest`。
4. **双轨主题注入（`scripts/registry/theme.mjs`）**：
   - 自动扫描源码中引用的扩展语义色（`EXTRA_COLOR_TOKENS`）及 `--ui-duration-*`、`--ui-radius-*`、`--ui-z-*` 刻度，从 `packages/tokens/src/` 读取真值写入条目 `cssVars` / `css`，由 CLI 合并至消费方主题样式表。

---

## 3. 自动化校验门禁

- **`pnpm registry:validate`**（`scripts/validate-registry.mjs`）：校验全部 621 个条目的 JSON Schema 结构、文件存在性、兄弟依赖闭环（无悬空引用）、npm 依赖均携带精确版本号、无未改写的内部相对导入或 `@matt-ui/utils`。
- **`pnpm registry:check`**：依次执行 `registry:generate`、`registry:validate` 与 `git diff --exit-code -- registry registry.json`，保证生成物与源码 100% 幂等同步。
- **`pnpm test:registry`**（`scripts/registry-fixture.mjs`）：在全新临时 Vite + React 19 + Tailwind v4 项目中通过 `@matt-ui/cli` 真实安装核心组件（`button`、`badge`、`tabs`、`dialog`），执行 `tsc`、`vite build` 与 Chromium 浏览器端到端检查（验证 `--signal`、`aria-busy`、Tabs 切换、Dialog `--ui-z-modal` 层级与 Escape 关闭）。

---

## 4. `@matt-ui/cli` 安全边界与行为规范

`@matt-ui/cli` 第一版仅提供 `add` 子命令，面向不可信远程输入与多样化本地工程执行以下强制安全防护：

1. **输入白名单校验**：
   - 仅接受合法 Registry 地址与 kebab-case 组件名，拒绝含 `..`、绝对路径、控制字符或 shell 元字符的参数；
   - 待安装的外部 npm 依赖字符串 `MUST` 匹配严格 SemVer 包名正则（禁止传递标志位如 `--scripts-prepend-node-path` 或任意命令行参数）。
2. **文件系统写入防逃逸**：
   - 所有目标写入路径（组件文件、`utils.ts`、全局样式表）在写入前 `MUST` 解析真实路径并验证严格位于项目根目录内部，阻止 `..` 路径穿越与符号链接逃逸；
   - **默认保护既有文件**：目标文件已存在时默认拒绝覆盖，仅在用户显式传入 `--overwrite` 时覆盖。
3. **零命令注入的包管理器执行**：
   - 向上遍历目录探测包管理器（`pnpm-lock.yaml` → `yarn.lock` → `bun.lock` / `bun.lockb` → `package-lock.json`），支持 Monorepo 子包内正确识别工作区包管理器；
   - 仅通过 `spawn(bin, args, { shell: false })` 参数数组调用安装命令，禁止拼接 shell 字符串。
4. **目录与样式表自适应**：
   - 自动识别 `src/` 目录结构与无 `src/` 的 Next.js App Router 目录结构；
   - 按序探测 `src/index.css`、`src/app/globals.css`、`app/globals.css`，合并写入缺失的 CSS 变量与 `@theme inline` 映射而不破坏宿主原有主题规则。

---

## 5. 发布就绪契约

- 所有对外发布包（`tokens`、`utils`、`ui`、`motion`、`web-components`、`cli`）必须声明 `publishConfig.access = "public"`、`repository`、`files` 与简体中文 `README.md`；
- 版本演进通过 `.changeset/config.json`（Changesets）管理；
- 任何 `npm publish` 与生产环境部署操作均需用户逐次明确批准，CI 流水线严禁自动发布。
