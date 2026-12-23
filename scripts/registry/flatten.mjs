/**
 * 把一个组件目录里的多个源文件合并成一个可独立使用的文件。
 *
 * 组件在 packages/ui 中按职责拆成多个文件（类型、样式定义、内部部件、主文件），
 * 而 Registry 使用者期望每个组件是一个文件。合并时：
 *   - 去掉文件之间的相对导入；
 *   - 把工作区包的导入改写为使用者项目中的别名；
 *   - 合并来自同一模块的导入；
 *   - 内部部件不再导出。
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { IMPORT_REWRITES } from "./constants.mjs";

const IMPORT_PATTERN = /^import\s+(type\s+)?([\s\S]*?)\s+from\s+"([^"]+)";\n/gm;
const INTERNAL_REEXPORT_PATTERN = /^export\s+(?:type\s+)?\{[\s\S]*?\}\s+from\s+"\.\/[^"]+";\n?/gm;
const HEADER_COMMENT = /^\/\*\*[\s\S]*?\*\/\n/;
const USE_CLIENT = /^"use client";\n+/;

/** 从兄弟组件目录的出口导入，例如 ../button/index.js */
const SIBLING_COMPONENT = /^\.\.\/([a-z0-9-]+)\/index\.js$/;

/** 工作区跨包组件子路径导入（@matt-ui/ui/*、@matt-ui/motion/*、@matt-ui/screens/*）；安装后同属 components/ui */
const WORKSPACE_PACKAGE_COMPONENT = /^@matt-ui\/(?:ui|motion|screens)\/([a-z0-9-]+)$/;

/** 文件在合并结果中的先后：数据、样式定义、类型、内部部件、主文件 */
const rank = (file, name) => {
  // 数据模块最先：其他模块在顶层求值它的常量，必须避免 TDZ
  if (file === `${name}.data.ts`) return -1;
  if (file === `${name}.variants.ts`) return 0;
  if (file === `${name}.types.ts`) return 1;
  if (file === `${name}.tsx`) return 3;
  return 2;
};

/** 组件目录中参与合并的源文件，按合并顺序排列；同优先级按文件名保证确定性 */
const sourceFiles = (dir, name) =>
  readdirSync(dir)
    .filter((file) => /\.tsx?$/.test(file) && !file.includes(".test.") && file !== "index.ts")
    .toSorted((a, b) => rank(a, name) - rank(b, name) || a.localeCompare(b));

/** 把一条导入语句的具名部分拆成单个标识符，类型导入加上 type 前缀 */
const namedSpecifiers = (isType, clause, specifier) => {
  const trimmed = clause.trim();
  if (!trimmed.startsWith("{") || !trimmed.endsWith("}")) {
    throw new Error(`Registry 扁平化暂仅支持具名导入，发现非常规导入：${trimmed} (${specifier})`);
  }
  return trimmed
    .slice(1, -1)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => (isType && !item.startsWith("type ") ? `type ${item}` : item));
};

/**
 * 一条导入在合并后的文件里应当指向哪里。
 * 兄弟组件改为使用者项目中的组件路径；同目录内的相对导入返回 null，表示直接去掉。
 * 非法跨目录相对导入立即报错，避免静默丢弃。
 */
const resolveTarget = (specifier, siblings) => {
  const sibling =
    specifier.match(SIBLING_COMPONENT)?.[1] ?? specifier.match(WORKSPACE_PACKAGE_COMPONENT)?.[1];
  if (sibling) {
    siblings.add(sibling);
    return `@/components/ui/${sibling}`;
  }
  if (specifier.startsWith("../")) {
    throw new Error(`跨组件相对导入必须从兄弟目录出口引入（../<name>/index.js）：${specifier}`);
  }
  if (specifier.startsWith(".")) return null;
  return IMPORT_REWRITES[specifier] ?? specifier;
};

/** 取出一个文件的导入，返回去掉导入后的正文 */
const extractImports = (code, imports, siblings) =>
  code
    .replace(INTERNAL_REEXPORT_PATTERN, "")
    .replace(IMPORT_PATTERN, (statement, isType, clause, specifier) => {
      const target = resolveTarget(specifier, siblings);
      if (target === null) return "";
      const names = imports.get(target) ?? new Set();
      namedSpecifiers(Boolean(isType), clause, specifier).forEach((item) => names.add(item));
      imports.set(target, names);
      return "";
    });

/** 合并同模块下同时存在的值导入与 type 导入（保留值导入，去掉重复的 type X） */
const dedupeSpecifiers = (names) => {
  const values = new Set([...names].filter((item) => !item.startsWith("type ")));
  return [...names]
    .filter((item) => !item.startsWith("type ") || !values.has(item.slice(5)))
    .toSorted();
};

const renderImports = (imports) =>
  [...imports.entries()]
    .toSorted(([a], [b]) => a.localeCompare(b))
    .map(
      ([specifier, names]) =>
        `import { ${dedupeSpecifiers(names).join(", ")} } from "${specifier}";`,
    )
    .join("\n");

/** index.ts 重新导出的具名值集合：扁平产物中这些名字的 export 无条件保留 */
const publicValueNames = (indexCode) => {
  const names = new Set();
  for (const match of indexCode.matchAll(/^export\s+(?!type\b)\{([^}]+)\}\s+from/gm)) {
    for (const part of match[1].split(",")) {
      const name = part.trim().replace(/\s+as\s+.*$/, "");
      if (name && !name.startsWith("type ")) names.add(name);
    }
  }
  return names;
};

/**
 * 在合并后的完整产物上校正 export 声明。
 * 判断依据是整个产物的出现次数：
 *   - index.ts 出口承诺的名字无条件保留 export（公开 API）；
 *   - 仅数据模块与内部部件模块（rank -1/2）中的非公开声明剥离 export；
 *   - 样式、类型与主文件保留源模块的 export 语义（export 在 oxlint 中计为引用）；
 *   - 名字已带 export 声明的冗余 export { X } 列表整行删除（否则 TS2323 重复导出）。
 */
const reconcileExports = (source, publicNames, internalNames) => {
  const lines = source.split("\n");
  return lines
    .map((line) => {
      const decl = line.match(
        /^export\s+(?:const|function|class|interface|type)\s+([A-Za-z_$][\w$]*)/,
      );
      // 只有内部部件模块里的非公开声明才剥离 export；
      // 样式/类型/主文件保留源语义（export 在 oxlint 中计为引用）
      if (decl && internalNames.has(decl[1]) && !publicNames.has(decl[1])) {
        return line.replace(/^export\s+/, "");
      }
      return line;
    })
    .join("\n");
};

/** 删除/收窄 export { X } 列表：已带 export 声明的名字重复导出会触发 TS2323 */
const dedupeExportLists = (source) => {
  const declared = new Set();
  for (const match of source.matchAll(
    /^export\s+(?:type\s+)?(?:const|function|class|interface|type)\s+([A-Za-z_$][\w$]*)/gm,
  )) {
    declared.add(match[1]);
  }
  // 列表可能位于合并产物末尾（trim 前没有尾换行），\}; 后的换行必须可选
  return source.replace(/^export\s+(?:type\s+)?\{([^}]*)\};[ \t]*\n?/gm, (block, names) => {
    const remaining = names
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)
      .filter((item) => !declared.has(item.replace(/\s+as\s+.*$/, "")));
    if (remaining.length === 0) return "";
    if (remaining.length === names.split(",").filter((item) => item.trim()).length) return block;
    const typePrefix = /^export\s+type\s/.test(block) ? "type " : "";
    return `export ${typePrefix}{ ${remaining.join(", ")} };\n`;
  });
};

/**
 * @param name 组件名，也是它的目录名
 * @returns 合并后的源码、它用到的外部模块，以及它依赖的兄弟组件
 */
export const flattenComponent = (dir, name) => {
  const imports = new Map();
  const siblings = new Set();
  let useClient = false;
  let header = "";
  const internalNames = new Set();
  let publicNames = new Set();
  try {
    publicNames = publicValueNames(readFileSync(join(dir, "index.ts"), "utf8"));
  } catch {
    // 没有 index.ts 的目录仍然按纯内部部件处理
  }

  const bodies = sourceFiles(dir, name).map((file) => {
    let code = readFileSync(join(dir, file), "utf8");
    if (USE_CLIENT.test(code)) useClient = true;
    code = code.replace(USE_CLIENT, "");
    // .ts 模块没有 JSX，赋值号后的 `<T>(` 必然是泛型箭头；合并产物是 .tsx，
    // 需要补尾逗号消歧（tsx 里 `<T>(` 会被当作 JSX 解析）。prettier 在 .ts 源文件里
    // 会剥掉这个逗号，所以只能在生成期转换。类型实参位置（如 foo<Bar>(x)）补逗号同样合法。
    // 限制：只覆盖赋值位置的泛型箭头，且类型参数内不得含尖括号或括号
    // （`<T extends Foo<Bar>>` 这类嵌套约束不匹配）。实参位置的泛型箭头（如
    // `useMemo(<T>() => ...)`）不转换——组件源码应避免这种写法；漏网的转换
    // 会让产物 tsx 语法非法，在消费方构建期响亮失败，不会静默出错。
    if (file.endsWith(".ts")) code = code.replace(/(=\s*)<([A-Z][^<>()]*?)>\s*\(/g, "$1<$2,>(");
    const isMain = file === `${name}.tsx`;
    if (isMain) header = code.match(HEADER_COMMENT)?.[0] ?? "";
    // 数据模块与内部部件都不对外导出：类型色表、UX 规格与内部类型是消费方无需感知的实现细节
    if (rank(file, name) === 2 || rank(file, name) === -1) {
      for (const match of code.matchAll(
        /^export\s+(?:const|function|class|interface|type)\s+([A-Za-z_$][\w$]*)/gm,
      )) {
        internalNames.add(match[1]);
      }
    }
    return extractImports(code.replace(HEADER_COMMENT, ""), imports, siblings).trim();
  });

  const joined = [useClient ? '"use client";\n' : "", header, renderImports(imports), "", ...bodies]
    .join("\n")
    .replace(/\n{3,}/g, "\n\n");
  const source = dedupeExportLists(reconcileExports(joined, publicNames, internalNames));
  return { source: `${source.trim()}\n`, modules: [...imports.keys()], siblings: [...siblings] };
};
