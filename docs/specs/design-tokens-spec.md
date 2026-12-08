# Design Token 与主题规范（Design Tokens Spec v1.0）

> **状态**：正式规范（v1.0）  
> **参考实现**：`packages/tokens/`、`scripts/registry/constants.mjs`、`scripts/registry/theme.mjs`

---

## 1. 设计语言与命名规则

`matt-ui` 采用 **清透冷调岩板灰阶 + 鸢尾紫品牌主色 + 深邃紫信号色** 的视觉体系。全部 Design Token `MUST` 满足以下命名与来源约束：

1. **统一前缀**：所有 CSS 自定义属性以 `--ui-*` 命名，集中定义在 `packages/tokens/src/`，组件源码 `MUST NOT` 自行定义硬编码色值、时长或非刻度层级。
2. **双主题切换机制**：
   - 默认浅色主题绑定在 `:root, .light, [data-theme="light"]`（声明 `color-scheme: light`）；
   - 深色主题绑定在 `.dark, [data-theme="dark"]`（声明 `color-scheme: dark`）；
   - 支持整页切换与局部容器嵌套作用域。
3. **Tailwind CSS v4 映射**：`packages/tokens/src/tailwind.css` 通过 `@theme inline` 将 `--ui-*` 映射为标准工具类（如 `bg-primary`、`text-signal-foreground`、`border-input`、`outline-ring`），并配置 `@custom-variant dark` 同步识别 `.dark` 与 `[data-theme="dark"]`。

---

## 2. 语义色体系与 WCAG AA 对比度红线

### 2.1 强制对比度标准

修改 `packages/tokens/src/themes/light.css` 或 `dark.css` 时，`MUST` 满足以下全部 WCAG AA 门槛并通过 `tests/consumer-fixture` 的 Axe 扫描：

- **前景 / 表面配对**：所有 `*-foreground` 相对对应表面（及 `muted-foreground` 相对 `background`、`card`、`muted`）对比度 `>= 4.5:1`；
- **柔和状态底色（徽章 / 提示横幅）**：状态文字色（`--ui-success`、`--ui-warning`、`--ui-destructive`）叠加在 12%～14% 透明同色柔和底色（位于 `--ui-background` 或 `--ui-card` 之上）时，最终合成对比度 `MUST >= 4.5:1`；
- **非文本 UI 边界**：`--ui-input` 与 `--ui-ring` 相对 `--ui-background` 与 `--ui-card` 对比度 `MUST >= 3:1`；
- **禁止二次降不透明度**：已在 `text-muted-foreground` 下的辅助文字 `MUST NOT` 再追加 `/75`、`/80` 或容器 `opacity-80` 导致浅色下跌破 `4.5:1`。

### 2.2 核心语义色基线

| 语义角色                         | 浅色取值（`light.css`）                     | 深色取值（`dark.css`）                         | 关键约束                                |
| -------------------------------- | ------------------------------------------- | ---------------------------------------------- | --------------------------------------- |
| 画布 / 正文                      | `#f2f3f7` / `#131418`                       | `#111216` / `#f4f4f7`                          | 对比度 > 16:1                           |
| 卡片 / 浮层                      | `#ffffff` / `#131418`                       | `#191a20` / `#f4f4f7`                          | 相对画布形成清晰明度阶梯                |
| 主操作（`primary`）              | `#7a5ee4` / `#ffffff`                       | `#765ae8` / `#ffffff`                          | 对比度 >= 4.6:1                         |
| 弱辅助文字（`muted-foreground`） | `#525560`                                   | `#a3a6b3`                                      | 相对画布/卡片/次级面均 > 6.4:1          |
| **信号色（`signal`）**           | `#6547d4` / `#ffffff`                       | `#6547d4` / `#ffffff`                          | **浅深主题恒定一致**（对比度 6.17:1）   |
| 边框 / 输入框 / 焦点环           | `rgba(19,20,24,0.065)` / `0.46` / `#7a5ee4` | `rgba(255,255,255,0.075)` / `0.35` / `#8b73f2` | `input`、`ring` 相对背景与卡片均 >= 3:1 |
| 破坏性（`destructive`）          | `#b91c1c` / `#ffffff`                       | `#f87171` / `#111216`                          | 实底与 12% 柔和底均 >= 4.7:1            |
| 成功（`success`）                | `#166534` / `#ffffff`                       | `#34d399` / `#111216`                          | 实底与 12% 柔和底均 >= 5.3:1            |
| 警告（`warning`）                | `#92400e` / `#ffffff`                       | `#fbbf24` / `#111216`                          | 实底与 14% 柔和底均 >= 5.1:1            |
| 信息（`info`）                   | `#6547d4` / `#ffffff`                       | `#b49eff` / `#111216`                          | 对比度 >= 6.1:1                         |

---

## 3. 主题无关刻度（Scales）

### 3.1 浮层层级刻度（`scales/z-index.css`）

组件 `MUST` 仅使用以下层级刻度（如 `z-(--ui-z-modal)`），**严禁使用 `z-50`、`z-[9999]` 等刻度外魔数**：

| Token             | 数值  | 用途                                                 |
| ----------------- | ----- | ---------------------------------------------------- |
| `--ui-z-base`     | `0`   | 常规文档流                                           |
| `--ui-z-sticky`   | `100` | 吸顶栏、固定表头                                     |
| `--ui-z-dropdown` | `200` | 下拉菜单、选择器列表                                 |
| `--ui-z-overlay`  | `300` | 模态框与抽屉背景遮罩                                 |
| `--ui-z-modal`    | `400` | 对话框（Dialog / Sheet / SettleModal / AlertDialog） |
| `--ui-z-popover`  | `500` | 弹出卡片（Popover / PreviewCard / DatePicker）       |
| `--ui-z-toast`    | `600` | 全局通知堆叠（Toast）                                |
| `--ui-z-tooltip`  | `700` | 工具提示（Tooltip / DirectionalTooltip）             |

### 3.2 动效时长与减弱动效（`scales/motion.css`）

| Token                   | 默认值  | `prefers-reduced-motion: reduce` | 用途                   |
| ----------------------- | ------- | -------------------------------- | ---------------------- |
| `--ui-duration-instant` | `80ms`  | `0.01ms`                         | 微反馈、瞬时切换       |
| `--ui-duration-fast`    | `140ms` | `0.01ms`                         | 悬停、按钮状态、焦点环 |
| `--ui-duration-normal`  | `220ms` | `0.01ms`                         | 展开折叠、浮层进出场   |
| `--ui-duration-slow`    | `360ms` | `0.01ms`                         | 抽屉滑入、大型布局过渡 |

> 减弱动效时压至 `0.01ms` 而非 `0ms`，确保依赖 `transitionend` / `animationend` 事件的状态机仍能正常完成收敛。

### 3.3 圆角、间距、字体与阴影

- **基准圆角**：`--ui-radius: 0.5rem`（`8px`），按比例派生 `sm`～`4xl` 与 `full`。
- **基准间距**：`--ui-spacing: 0.25rem`（`4px`）。
- **系统原生字体栈**：不打包外部 WebFont 文件，消除首屏字体闪烁（FOIT/FOUT）。
- **轻盈漫射阴影**：`--ui-shadow-xs` 至 `--ui-shadow-xl` 全部基于 `--ui-shadow-color` 与 `--ui-specular` 动态混合，自动适配浅/深主题。

---

## 4. 双轨样式分发契约

1. **npm 预编译样式轨（`@matt-ui/ui/styles.css`、`@matt-ui/motion/styles.css`）**：
   - 通过 `@tailwindcss/cli` 编译，不引入 Preflight，不污染消费方页面基础排版；
   - 消费方无需安装 Tailwind 即可完整渲染组件、主题切换、焦点环与浮层层级。
2. **Registry 源码注入轨（`scripts/registry/constants.mjs`）**：
   - 源码组件优先消费宿主项目已有的标准语义色（`primary`、`secondary`、`muted`、`accent`、`border`、`input`、`ring`、`destructive` 等）；
   - 仅将宿主主题通常缺失的扩展语义色登记在 `EXTRA_COLOR_TOKENS`（`signal`、`signal-foreground`、`destructive-foreground`、`success`、`success-foreground`、`warning`、`warning-foreground`、`info`、`info-foreground`），并随组件自动注入动效、圆角与 `--ui-z-*` 层级刻度，单一事实源全部读取自 `packages/tokens/src/`。
