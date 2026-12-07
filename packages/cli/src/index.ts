/** @matt-ui/cli 编程式公开入口（不触发 CLI 参数执行）。 */
export { parseCliArgs } from "./cli.js";
export { tokenBlock, writeTokens } from "./css.js";
export { detectPackageManager, installComponents, validateDependencySpecs } from "./install.js";
export type { InstallOptions, RegistryFile, RegistryIndex, RegistryItem } from "./install.types.js";
export { loadRegistry, readRegistryFile, type RegistrySource } from "./source.js";
