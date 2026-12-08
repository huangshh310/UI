/** 本文件由 scripts/sync-ux-kernel.mjs 从 packages/ui/src/components/file-type 单源同步生成，请勿手工修改。 */
/**
 * FileType 的解析逻辑：把扩展名、文件名、路径、URL 或 MIME 类型
 * 解析为图标 type；以及渲染所需的家族/颜色/标签归并。
 * 数据表见 file-type.data.ts（跨端唯一事实源）。
 */
import { FILE_TYPE_DATA } from "./file-type.data.js";
import type { FileTypeEntry } from "./file-type.data.js";
import type { FileTypeCategory, FileTypeName } from "./file-type.data.js";

export interface ResolvedFileType {
  type: string;
  category: FileTypeCategory;
  /** 扩展名标签；家族或空白文件没有标签 */
  label?: string;
  /** 颜色定义：hex 类型色与可选的填充/字形/前景覆盖 */
  entry: FileTypeEntry;
}

/** 可作为 type 直接传入的家族名（纯字形，无标签） */
export const FILE_TYPE_CATEGORIES = [
  "archive",
  "audio",
  "code",
  "design",
  "document",
  "empty",
  "executable",
  "folder",
  "font",
  "image",
  "presentation",
  "spreadsheet",
  "video",
] as const;

/** `Object.hasOwn` 在低于 ES2022 lib 的消费方项目中无法通过类型检查 */
function has(record: object, key: string) {
  return Object.prototype.hasOwnProperty.call(record, key);
}

function isCategory(value: string): value is FileTypeCategory {
  return (FILE_TYPE_CATEGORIES as readonly string[]).includes(value);
}

const { categoryColors, extensions, mimeTypes, fileNames, extensionAliases, namePatterns } =
  FILE_TYPE_DATA;

const NAME_PATTERN_REGEXES: [RegExp, string][] = namePatterns.map(([pattern, type]) => [
  new RegExp(pattern),
  type,
]);

function categoryEntry(category: string): FileTypeEntry {
  return (
    categoryColors[category] ?? {
      category,
      hex: "#71717a",
      fill: "#d4d4d8",
      glyph: "#3f3f46",
    }
  );
}

export function resolveFileType(type?: string): ResolvedFileType {
  const key = (type ?? "").trim().toLowerCase().replace(/^\.+/, "");

  if (!key || key === "empty") {
    return { type: "empty", category: "empty", entry: categoryEntry("empty") };
  }

  const extension = has(extensions, key) ? extensions[key] : undefined;
  if (extension) {
    return {
      type: key,
      category: extension.category as FileTypeCategory,
      label: extension.label ?? key.toUpperCase(),
      entry: extension,
    };
  }

  if (isCategory(key)) {
    return { type: key, category: key, entry: categoryEntry(key) };
  }

  return {
    type: key,
    category: "file",
    label: key.toUpperCase(),
    entry: categoryEntry("file"),
  };
}

/** 任意 type 的家族，用于文件列表的分组或过滤 */
export function getFileTypeCategory(type?: string): FileTypeCategory {
  return resolveFileType(type).category;
}

/** MIME 主类型到默认图标的回落表 */
const MIME_FAMILIES: Record<string, string> = {
  image: "image",
  video: "video",
  audio: "audio",
  font: "font",
  text: "txt",
};

const MIME_PATTERN =
  /^(application|audio|font|image|message|model|multipart|text|video)\/[\w.+-]+$/;
const URL_ORIGIN = /^[a-z][\w+.-]*:\/\/[^/]*/;
const NAME_END = /(\.\d*[a-z][a-z\d]*|[\\/])$/;

/** MIME 子类型解释：存储键扩展名优先，媒体子类型只在自己家族内有效（audio/webm 是音频） */
function mimeSubtypeType(family: string, subtype: string): FileTypeName | undefined {
  // 点后的已知扩展名说明这是存储键（"image/a.png"）
  const tail = subtype.slice(subtype.lastIndexOf(".") + 1);
  if (subtype.includes(".") && has(extensions, tail)) return tail as FileTypeName;
  const subtypeCategory = extensions[subtype]?.category;
  if (
    subtypeCategory !== undefined &&
    (family === "application" || family === "text" || subtypeCategory === family)
  ) {
    return subtype as FileTypeName;
  }
  return undefined;
}

/** MIME 类型的家族解析：精确匹配、子类型解释与媒体家族回落 */
function resolveMime(mime: string): FileTypeName | (string & {}) {
  if (has(mimeTypes, mime)) return mimeTypes[mime] as FileTypeName;
  const [family = "", subtype = ""] = mime.split("/");
  return mimeSubtypeType(family, subtype) ?? ((MIME_FAMILIES[family] ?? "empty") as FileTypeName);
}

/**
 * 计算图标的可访问名称：完整拼写类型名优先于家族名；
 * 自定义字符串标签是图标语义的一部分（"V3, DOCX file"）。
 */
export function fileTypeAccessibleName(
  resolved: ResolvedFileType,
  label?: string,
): string | undefined {
  const spelled = resolved.label ? resolved.type.toUpperCase() : undefined;
  const typeName = spelled ? `${spelled} file` : FILE_TYPE_DATA.categoryNames[resolved.category];
  const custom = label ? label.toUpperCase() : "";
  return custom && custom !== resolved.label && custom !== spelled
    ? `${label}, ${typeName}`
    : typeName;
}

/**
 * 把文件名、路径、URL、裸扩展名或 MIME 类型解析为 type。
 * 以斜杠结尾的路径是文件夹；well-known 名称解析到各自类型
 * （Dockerfile、.env.local、go.mod、LICENSE）；其他无扩展名
 * 名称是空白文件；未知扩展名原样返回并渲染为中性。
 */
/** 归一化输入：URL 只读路径，query/hash 只在值不像文件名时剥离 */
function normalizeInput(value: string): string {
  const input = value.trim().toLowerCase();
  // "?" 或 "#" 可能是普通名称的一部分（"invoice #12.pdf"），
  // 所以 URL 之外只有当值本身不像文件名时才把其后视为 query。
  if (URL_ORIGIN.test(input)) {
    return (input.split(/[?#]/)[0] ?? "").replace(URL_ORIGIN, "");
  }
  // 以扩展名或斜杠结尾的值不带 query/hash；扩展名含字母，
  // 所以 "?v=1.2" 仍然是 query。
  return NAME_END.test(input) ? input : (input.split(/[?#]/)[0] ?? "");
}

export function getFileType(value: string): FileTypeName | (string & {}) {
  const input = normalizeInput(value);
  if (!input || input === "/") return "empty";
  if (input.endsWith("/") || input.endsWith("\\")) return "folder";

  const mime = (input.split(";")[0] ?? "").trim();
  if (MIME_PATTERN.test(mime)) return resolveMime(mime);

  return resolveNameType(input.split(/[\\/]/).pop() ?? "");
}

/** 文件名解析：well-known 名称、别名、特殊模式与裸扩展名/家族 */
function resolveNameType(name: string): FileTypeName | (string & {}) {
  if (has(fileNames, name)) return fileNames[name] as FileTypeName;
  const dot = name.lastIndexOf(".");
  const extension = name.slice(dot + 1);
  if (has(extensionAliases, extension)) return extensionAliases[extension] as FileTypeName;
  if (!has(extensions, extension)) {
    const match = NAME_PATTERN_REGEXES.find(([pattern]) => pattern.test(name));
    if (match) return match[1] as FileTypeName;
  }
  // 没有点或只有前导点：裸扩展名或家族（"pdf"、".pdf"、"image"）直接解析，
  // 其他（"notes"、".hidden"）没有类型
  if (dot <= 0) {
    return resolveFileType(extension).category === "file" ? "empty" : (extension as FileTypeName);
  }
  return (extension || "empty") as FileTypeName;
}
