# @matt-ui/cli

`matt-ui` 的 Registry 源码安装 CLI。

## 用法

```bash
npx @matt-ui/cli add button dialog tabs
```

## 特性

- 仅从已验证的 `registry.json` 与锁定的精确 SemVer 依赖安装，禁止隐式安装 `latest`。
- 对所有写入路径执行工作区边界与软链安全校验，默认保护已存在文件（需显式 `--overwrite` 才允许覆盖）。
- 自动检测项目包管理器（向上查找 `pnpm-lock.yaml` / `yarn.lock` / `bun.lock*` / `package-lock.json`），自动合并项目主题 CSS 与缺失的 `--ui-*` Token。
