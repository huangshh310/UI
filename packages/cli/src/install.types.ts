/** Registry 安装器使用的条目与选项类型。 */
export interface RegistryFile {
  path: string;
  target: string;
}

export interface RegistryItem {
  name: string;
  dependencies?: string[];
  registryDependencies?: string[];
  files: RegistryFile[];
  cssVars?: {
    light?: Record<string, string>;
    dark?: Record<string, string>;
  };
  css?: Record<string, Record<string, Record<string, string>>>;
}

export interface RegistryIndex {
  items: RegistryItem[];
}

export interface InstallOptions {
  cwd: string;
  names: string[];
  registrySource: string;
  skipInstall?: boolean;
  overwrite?: boolean;
}
