/** matt-ui CLI 的参数解析。第一版只提供 add，保持安装语义明确。 */
import type { InstallOptions } from "./install.types.js";

const valueAfter = (args: string[], index: number, flag: string): string => {
  const value = args[index + 1];
  if (!value || value.startsWith("--")) throw new Error(`${flag} 缺少值`);
  return value;
};

export const parseCliArgs = (argv: string[], cwd = process.cwd()): InstallOptions => {
  const [command, ...args] = argv;
  if (command !== "add") {
    throw new Error(
      "用法：matt-ui add <组件...> [--registry <源>] [--cwd <目录>] [--overwrite] [--skip-install]",
    );
  }
  const names: string[] = [];
  let registrySource = "huangshh310/UI";
  let targetCwd = cwd;
  let skipInstall = false;
  let overwrite = false;
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === "--registry") {
      registrySource = valueAfter(args, index, arg);
      index += 1;
    } else if (arg === "--cwd") {
      targetCwd = valueAfter(args, index, arg);
      index += 1;
    } else if (arg === "--skip-install") {
      skipInstall = true;
    } else if (arg === "--overwrite") {
      overwrite = true;
    } else if (!arg.startsWith("--")) {
      names.push(arg);
    } else {
      throw new Error(`未知参数：${arg}`);
    }
  }
  if (!names.length) throw new Error("至少需要一个组件名");
  return { cwd: targetCwd, names, registrySource, skipInstall, overwrite };
};
