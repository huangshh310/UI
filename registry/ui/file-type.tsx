// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
/**
 * FileType：文件类型图标。
 *
 * 以品牌色与家族色绘制一页带折角的文档，页面下方压印扩展名标签或家族字形。
 * 支持 outline / solid / light / mono 四种形态、mini 到 xl 六档尺寸，
 * 以及用 getFileType 从文件名、路径、URL 或 MIME 类型解析类型。
 * 颜色取自共享数据表（file-type.data.ts）的 hex 值并以内联变量注入，
 * 与跨框架 Web Components 内核保持同一份事实源。
 *
 * 交互约定：组件自身不可聚焦、无键盘行为，
 * 需要操作时由外层 Button 或链接包装并提供自己的可访问名称。
 */

import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { type CSSProperties, type ComponentProps, type ReactNode } from "react";

interface FileTypeEntry {
  category: string;
  /** 类型色 hex，同时是 solid 页面填充与描边 */
  hex: string;
  /** 键名过长时的短标签，例如 Dockerfile 用 DOCK */
  label?: string;
  /** solid 页面填充覆盖（中性色填浅灰，避免读成深色块） */
  fill?: string;
  /** solid 字形/标签覆盖（中性浅页上的深灰字形） */
  glyph?: string;
  /** 标签文字色覆盖（黄色页配深棕文字） */
  foreground?: string;
}

interface FileTypeData {
  categoryColors: Record<string, FileTypeEntry>;
  categoryNames: Record<string, string>;
  extensions: Record<string, FileTypeEntry>;
  /** 全部已知扩展名（与 extensions 的键一致，供类型与遍历使用） */
  types: [
    "pdf",
    "doc",
    "docx",
    "odt",
    "rtf",
    "pages",
    "txt",
    "md",
    "log",
    "mdx",
    "eml",
    "srt",
    "vtt",
    "xls",
    "xlsx",
    "xlsm",
    "ods",
    "csv",
    "tsv",
    "numbers",
    "parquet",
    "sqlite",
    "db",
    "ppt",
    "pptx",
    "odp",
    "key",
    "png",
    "jpg",
    "jpeg",
    "gif",
    "webp",
    "avif",
    "heic",
    "bmp",
    "tif",
    "tiff",
    "ico",
    "raw",
    "svg",
    "mp4",
    "mov",
    "avi",
    "mkv",
    "webm",
    "mpeg",
    "mpg",
    "wmv",
    "m3u8",
    "mp3",
    "wav",
    "aac",
    "flac",
    "ogg",
    "m4a",
    "aiff",
    "opus",
    "js",
    "jsx",
    "mjs",
    "ts",
    "tsx",
    "html",
    "htm",
    "css",
    "scss",
    "json",
    "xml",
    "yaml",
    "yml",
    "sql",
    "py",
    "java",
    "php",
    "rb",
    "go",
    "rs",
    "c",
    "cpp",
    "h",
    "cs",
    "sh",
    "rss",
    "vue",
    "svelte",
    "graphql",
    "prisma",
    "wasm",
    "kt",
    "swift",
    "dart",
    "lua",
    "r",
    "scala",
    "ex",
    "ps1",
    "bat",
    "bash",
    "zsh",
    "ipynb",
    "env",
    "toml",
    "ini",
    "conf",
    "jsonc",
    "lock",
    "git",
    "ignore",
    "dockerfile",
    "makefile",
    "tf",
    "proto",
    "jsonl",
    "diff",
    "patch",
    "pem",
    "crt",
    "zip",
    "rar",
    "7z",
    "tar",
    "gz",
    "tgz",
    "bz2",
    "xz",
    "zst",
    "jar",
    "whl",
    "safetensors",
    "gguf",
    "onnx",
    "pt",
    "fig",
    "sketch",
    "psd",
    "ai",
    "eps",
    "indd",
    "aep",
    "xd",
    "exe",
    "msi",
    "dmg",
    "apk",
    "deb",
    "iso",
    "app",
    "pkg",
    "rpm",
    "ttf",
    "otf",
    "woff",
    "woff2",
  ];
  mimeTypes: Record<string, string>;
  fileNames: Record<string, string>;
  extensionAliases: Record<string, string>;
  namePatterns: [string, string][];
}

/** 类型所属的家族，决定字形与默认颜色 */
type FileTypeCategory =
  | "archive"
  | "audio"
  | "code"
  | "design"
  | "document"
  | "empty"
  | "executable"
  | "file"
  | "folder"
  | "font"
  | "image"
  | "presentation"
  | "spreadsheet"
  | "video";

/** 已知扩展名（数据表 types 元组的字面量成员） */
type FileTypeExtensionName = (typeof FILE_TYPE_DATA.types)[number];

/** 表格认识的全部类型；未知字符串渲染为中性文件 */
type FileTypeName = FileTypeExtensionName | FileTypeCategory;

const FILE_TYPE_DATA: FileTypeData = {
  categoryColors: {
    archive: { category: "archive", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    audio: { category: "audio", hex: "#db2777" },
    code: { category: "code", hex: "#2563eb" },
    design: { category: "design", hex: "#9333ea" },
    document: { category: "document", hex: "#2563eb" },
    empty: { category: "empty", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    executable: { category: "executable", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    file: { category: "file", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    folder: { category: "folder", hex: "#7c3aed" },
    font: { category: "font", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    image: { category: "image", hex: "#7c3aed" },
    presentation: { category: "presentation", hex: "#dc2626" },
    spreadsheet: { category: "spreadsheet", hex: "#16a34a" },
    video: { category: "video", hex: "#2563eb" },
  },
  categoryNames: {
    archive: "Archive",
    audio: "Audio file",
    code: "Code file",
    design: "Design file",
    document: "Document",
    empty: "File",
    executable: "Application",
    file: "File",
    folder: "Folder",
    font: "Font file",
    image: "Image",
    presentation: "Presentation",
    spreadsheet: "Spreadsheet",
    video: "Video",
  },
  extensions: {
    // 文档
    pdf: { category: "document", hex: "#ea580c" },
    doc: { category: "document", hex: "#2563eb" },
    docx: { category: "document", hex: "#2563eb" },
    odt: { category: "document", hex: "#2563eb" },
    rtf: { category: "document", hex: "#2563eb" },
    pages: { category: "document", hex: "#d97706" },
    txt: { category: "document", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    md: { category: "document", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    log: { category: "document", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    mdx: { category: "document", hex: "#eab308", foreground: "#713f12" },
    eml: { category: "document", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    srt: { category: "document", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    vtt: { category: "document", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    // 表格
    xls: { category: "spreadsheet", hex: "#16a34a" },
    xlsx: { category: "spreadsheet", hex: "#16a34a" },
    xlsm: { category: "spreadsheet", hex: "#16a34a" },
    ods: { category: "spreadsheet", hex: "#16a34a" },
    csv: { category: "spreadsheet", hex: "#16a34a" },
    tsv: { category: "spreadsheet", hex: "#16a34a" },
    numbers: { category: "spreadsheet", hex: "#16a34a", label: "NUM" },
    parquet: {
      category: "spreadsheet",
      hex: "#71717a",
      fill: "#d4d4d8",
      glyph: "#3f3f46",
      label: "PARQ",
    },
    sqlite: { category: "spreadsheet", hex: "#0284c7" },
    db: { category: "spreadsheet", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    // 演示文稿
    ppt: { category: "presentation", hex: "#dc2626" },
    pptx: { category: "presentation", hex: "#dc2626" },
    odp: { category: "presentation", hex: "#dc2626" },
    key: { category: "presentation", hex: "#2563eb" },
    // 图片
    png: { category: "image", hex: "#eab308", foreground: "#713f12" },
    jpg: { category: "image", hex: "#7c3aed" },
    jpeg: { category: "image", hex: "#7c3aed" },
    gif: { category: "image", hex: "#7c3aed" },
    webp: { category: "image", hex: "#7c3aed" },
    avif: { category: "image", hex: "#7c3aed" },
    heic: { category: "image", hex: "#7c3aed" },
    bmp: { category: "image", hex: "#7c3aed" },
    tif: { category: "image", hex: "#7c3aed" },
    tiff: { category: "image", hex: "#7c3aed" },
    ico: { category: "image", hex: "#7c3aed" },
    raw: { category: "image", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    svg: { category: "image", hex: "#eab308", foreground: "#713f12" },
    // 视频
    mp4: { category: "video", hex: "#2563eb" },
    mov: { category: "video", hex: "#2563eb" },
    avi: { category: "video", hex: "#2563eb" },
    mkv: { category: "video", hex: "#2563eb" },
    webm: { category: "video", hex: "#2563eb" },
    mpeg: { category: "video", hex: "#2563eb" },
    mpg: { category: "video", hex: "#2563eb" },
    wmv: { category: "video", hex: "#2563eb" },
    m3u8: { category: "video", hex: "#2563eb" },
    // 音频
    mp3: { category: "audio", hex: "#db2777" },
    wav: { category: "audio", hex: "#db2777" },
    aac: { category: "audio", hex: "#db2777" },
    flac: { category: "audio", hex: "#db2777" },
    ogg: { category: "audio", hex: "#db2777" },
    m4a: { category: "audio", hex: "#db2777" },
    aiff: { category: "audio", hex: "#db2777" },
    opus: { category: "audio", hex: "#db2777" },
    // 代码与数据
    js: { category: "code", hex: "#eab308", foreground: "#713f12" },
    jsx: { category: "code", hex: "#eab308", foreground: "#713f12" },
    mjs: { category: "code", hex: "#eab308", foreground: "#713f12" },
    ts: { category: "code", hex: "#2563eb" },
    tsx: { category: "code", hex: "#2563eb" },
    html: { category: "code", hex: "#ea580c" },
    htm: { category: "code", hex: "#ea580c" },
    css: { category: "code", hex: "#9333ea" },
    scss: { category: "code", hex: "#db2777" },
    json: { category: "code", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    xml: { category: "code", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    yaml: { category: "code", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    yml: { category: "code", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    sql: { category: "code", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    py: { category: "code", hex: "#2563eb" },
    java: { category: "code", hex: "#ea580c" },
    php: { category: "code", hex: "#4f46e5" },
    rb: { category: "code", hex: "#dc2626" },
    go: { category: "code", hex: "#0891b2" },
    rs: { category: "code", hex: "#ea580c" },
    c: { category: "code", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    cpp: { category: "code", hex: "#2563eb" },
    h: { category: "code", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    cs: { category: "code", hex: "#9333ea" },
    sh: { category: "code", hex: "#16a34a" },
    rss: { category: "code", hex: "#ea580c" },
    vue: { category: "code", hex: "#059669" },
    svelte: { category: "code", hex: "#ea580c" },
    graphql: { category: "code", hex: "#db2777", label: "GQL" },
    prisma: { category: "code", hex: "#0284c7" },
    wasm: { category: "code", hex: "#4f46e5" },
    kt: { category: "code", hex: "#7c3aed" },
    swift: { category: "code", hex: "#dc2626" },
    dart: { category: "code", hex: "#0d9488" },
    lua: { category: "code", hex: "#2563eb" },
    r: { category: "code", hex: "#0284c7" },
    scala: { category: "code", hex: "#e11d48" },
    ex: { category: "code", hex: "#9333ea" },
    ps1: { category: "code", hex: "#2563eb" },
    bat: { category: "code", hex: "#16a34a" },
    bash: { category: "code", hex: "#16a34a" },
    zsh: { category: "code", hex: "#16a34a" },
    ipynb: { category: "code", hex: "#ea580c" },
    // 配置与基础设施
    env: { category: "code", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    toml: { category: "code", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    ini: { category: "code", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    conf: { category: "code", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    jsonc: { category: "code", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    lock: { category: "code", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    git: { category: "code", hex: "#dc2626" },
    ignore: { category: "code", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    dockerfile: { category: "code", hex: "#2563eb", label: "DOCK" },
    makefile: { category: "code", hex: "#16a34a", label: "MAKE" },
    tf: { category: "code", hex: "#9333ea" },
    proto: { category: "code", hex: "#2563eb" },
    jsonl: { category: "code", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    diff: { category: "code", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    patch: { category: "code", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    pem: { category: "code", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    crt: { category: "code", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    // 压缩包
    zip: { category: "archive", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    rar: { category: "archive", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    "7z": { category: "archive", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    tar: { category: "archive", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    gz: { category: "archive", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    tgz: { category: "archive", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    bz2: { category: "archive", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    xz: { category: "archive", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    zst: { category: "archive", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    jar: { category: "archive", hex: "#ea580c" },
    whl: { category: "archive", hex: "#2563eb" },
    // 模型权重，打包方式同压缩包
    safetensors: {
      category: "archive",
      hex: "#71717a",
      fill: "#d4d4d8",
      glyph: "#3f3f46",
      label: "SAFE",
    },
    gguf: { category: "archive", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    onnx: { category: "archive", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    pt: { category: "archive", hex: "#dc2626" },
    // 设计
    fig: { category: "design", hex: "#9333ea" },
    sketch: { category: "design", hex: "#d97706" },
    psd: { category: "design", hex: "#0284c7" },
    ai: { category: "design", hex: "#ea580c" },
    eps: { category: "design", hex: "#9333ea" },
    indd: { category: "design", hex: "#db2777" },
    aep: { category: "design", hex: "#7c3aed" },
    xd: { category: "design", hex: "#c026d3" },
    // 应用程序
    exe: { category: "executable", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    msi: { category: "executable", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    dmg: { category: "executable", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    apk: { category: "executable", hex: "#16a34a" },
    deb: { category: "executable", hex: "#e11d48" },
    iso: { category: "executable", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    app: { category: "executable", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    pkg: { category: "executable", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    rpm: { category: "executable", hex: "#dc2626" },
    // 字体
    ttf: { category: "font", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    otf: { category: "font", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    woff: { category: "font", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
    woff2: { category: "font", hex: "#71717a", fill: "#d4d4d8", glyph: "#3f3f46" },
  },
  mimeTypes: {
    "application/pdf": "pdf",
    "application/msword": "doc",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
    "application/vnd.oasis.opendocument.text": "odt",
    "application/rtf": "rtf",
    "application/vnd.ms-excel": "xls",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
    "application/vnd.oasis.opendocument.spreadsheet": "ods",
    "application/vnd.ms-powerpoint": "ppt",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation": "pptx",
    "application/vnd.oasis.opendocument.presentation": "odp",
    "application/vnd.ms-excel.sheet.macroenabled.12": "xlsm",
    "application/zip": "zip",
    "application/x-zip-compressed": "zip",
    "application/vnd.rar": "rar",
    "application/x-rar-compressed": "rar",
    "application/x-7z-compressed": "7z",
    "application/x-tar": "tar",
    "application/gzip": "gz",
    "application/x-gzip": "gz",
    "application/x-bzip2": "bz2",
    "application/json": "json",
    "application/xml": "xml",
    "application/yaml": "yaml",
    "application/x-yaml": "yaml",
    "application/rss+xml": "rss",
    "application/javascript": "js",
    "application/x-httpd-php": "php",
    "application/x-sh": "sh",
    "application/x-msdownload": "exe",
    "application/x-msi": "msi",
    "application/vnd.android.package-archive": "apk",
    "application/vnd.debian.binary-package": "deb",
    "application/x-apple-diskimage": "dmg",
    "application/x-iso9660-image": "iso",
    "application/x-font-ttf": "ttf",
    "application/font-woff": "woff",
    "application/postscript": "eps",
    "application/vnd.adobe.photoshop": "psd",
    "image/vnd.adobe.photoshop": "psd",
    "image/jpeg": "jpg",
    "image/svg+xml": "svg",
    "image/x-icon": "ico",
    "image/vnd.microsoft.icon": "ico",
    "video/quicktime": "mov",
    "video/x-msvideo": "avi",
    "video/x-matroska": "mkv",
    "audio/mpeg": "mp3",
    "audio/wav": "wav",
    "audio/x-wav": "wav",
    "audio/mp4": "m4a",
    "audio/x-m4a": "m4a",
    "audio/x-flac": "flac",
    "audio/x-aiff": "aiff",
    "video/x-ms-wmv": "wmv",
    "text/plain": "txt",
    "text/markdown": "md",
    "text/x-markdown": "md",
    "text/x-python": "py",
    "text/x-c": "c",
    "text/yaml": "yaml",
    "text/csv": "csv",
    "text/tab-separated-values": "tsv",
    "text/html": "html",
    "text/css": "css",
    "text/javascript": "js",
    "text/xml": "xml",
    "application/java-archive": "jar",
    "application/x-ipynb+json": "ipynb",
    "application/vnd.sqlite3": "sqlite",
    "application/x-sqlite3": "sqlite",
    "application/vnd.apple.mpegurl": "m3u8",
    "application/x-mpegurl": "m3u8",
    "application/x-subrip": "srt",
    "message/rfc822": "eml",
    "application/x-rpm": "rpm",
    "application/x-pem-file": "pem",
    "application/x-x509-ca-cert": "crt",
    "application/pkix-cert": "crt",
    "application/zstd": "zst",
    "application/x-xz": "xz",
    "text/x-c++src": "cpp",
    "text/x-kotlin": "kt",
    "text/x-swift": "swift",
    "text/x-lua": "lua",
    "text/x-scala": "scala",
    "text/x-diff": "diff",
    "text/x-patch": "patch",
    "text/x-makefile": "makefile",
  },
  fileNames: {
    containerfile: "dockerfile",
    gnumakefile: "makefile",
    ".dev.vars": "env",
    ".gitignore": "git",
    ".gitattributes": "git",
    ".gitmodules": "git",
    ".gitkeep": "git",
    ".gitconfig": "git",
    ".git-blame-ignore-revs": "git",
    "bun.lockb": "lock",
    "go.sum": "lock",
    "go.mod": "go",
    "go.work": "go",
    gemfile: "rb",
    rakefile: "rb",
    brewfile: "rb",
    podfile: "rb",
    vagrantfile: "rb",
    fastfile: "rb",
    ".bashrc": "bash",
    ".bash_profile": "bash",
    ".bash_aliases": "bash",
    ".zshrc": "zsh",
    ".zprofile": "zsh",
    ".zshenv": "zsh",
    ".envrc": "sh",
    ".profile": "sh",
    ".editorconfig": "ini",
    ".npmrc": "ini",
    caddyfile: "conf",
    ".htaccess": "conf",
    ".babelrc": "json",
    ".swcrc": "json",
    readme: "txt",
    license: "txt",
    licence: "txt",
    changelog: "txt",
    codeowners: "txt",
    ".nvmrc": "txt",
    ".node-version": "txt",
    ".python-version": "txt",
    ".ruby-version": "txt",
    ".tool-versions": "txt",
    ".terraform-version": "txt",
  },
  extensionAliases: {
    cer: "crt",
    mak: "makefile",
    mk: "makefile",
    sqlite3: "sqlite",
  },
  types: [
    "pdf",
    "doc",
    "docx",
    "odt",
    "rtf",
    "pages",
    "txt",
    "md",
    "log",
    "mdx",
    "eml",
    "srt",
    "vtt",
    "xls",
    "xlsx",
    "xlsm",
    "ods",
    "csv",
    "tsv",
    "numbers",
    "parquet",
    "sqlite",
    "db",
    "ppt",
    "pptx",
    "odp",
    "key",
    "png",
    "jpg",
    "jpeg",
    "gif",
    "webp",
    "avif",
    "heic",
    "bmp",
    "tif",
    "tiff",
    "ico",
    "raw",
    "svg",
    "mp4",
    "mov",
    "avi",
    "mkv",
    "webm",
    "mpeg",
    "mpg",
    "wmv",
    "m3u8",
    "mp3",
    "wav",
    "aac",
    "flac",
    "ogg",
    "m4a",
    "aiff",
    "opus",
    "js",
    "jsx",
    "mjs",
    "ts",
    "tsx",
    "html",
    "htm",
    "css",
    "scss",
    "json",
    "xml",
    "yaml",
    "yml",
    "sql",
    "py",
    "java",
    "php",
    "rb",
    "go",
    "rs",
    "c",
    "cpp",
    "h",
    "cs",
    "sh",
    "rss",
    "vue",
    "svelte",
    "graphql",
    "prisma",
    "wasm",
    "kt",
    "swift",
    "dart",
    "lua",
    "r",
    "scala",
    "ex",
    "ps1",
    "bat",
    "bash",
    "zsh",
    "ipynb",
    "env",
    "toml",
    "ini",
    "conf",
    "jsonc",
    "lock",
    "git",
    "ignore",
    "dockerfile",
    "makefile",
    "tf",
    "proto",
    "jsonl",
    "diff",
    "patch",
    "pem",
    "crt",
    "zip",
    "rar",
    "7z",
    "tar",
    "gz",
    "tgz",
    "bz2",
    "xz",
    "zst",
    "jar",
    "whl",
    "safetensors",
    "gguf",
    "onnx",
    "pt",
    "fig",
    "sketch",
    "psd",
    "ai",
    "eps",
    "indd",
    "aep",
    "xd",
    "exe",
    "msi",
    "dmg",
    "apk",
    "deb",
    "iso",
    "app",
    "pkg",
    "rpm",
    "ttf",
    "otf",
    "woff",
    "woff2",
  ],
  namePatterns: [
    ["^\\.env\\.", "env"],
    ["^(docker|container)file\\.", "dockerfile"],
    ["^\\.\\w[\\w-]*ignore$", "ignore"],
  ],
};
export const fileTypeVariants = cva(
  [
    "@container relative inline-block shrink-0 align-middle leading-none select-none",
    "size-(--file-type-size)",
    "[--file-type-foreground:white]",
  ],
  {
    variants: {
      size: {
        mini: "[--file-type-size:--spacing(4.5)]",
        xs: "[--file-type-size:--spacing(6)]",
        sm: "[--file-type-size:--spacing(8)]",
        default: "[--file-type-size:--spacing(10)]",
        lg: "[--file-type-size:--spacing(12)]",
        xl: "[--file-type-size:--spacing(14)]",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
);

export const FILE_TYPE_PAGE_CLASS: Record<FileTypeVariant, string> = {
  outline: "fill-transparent stroke-(color:--file-type-outline)",
  light: "fill-muted stroke-(color:--file-type-outline)",
  solid: "fill-[var(--file-type-fill,currentColor)] stroke-[var(--file-type-fill,currentColor)]",
  mono: "fill-transparent stroke-(color:--file-type-outline)",
};

export const FILE_TYPE_FOLD_CLASS: Record<FileTypeVariant, string> = {
  outline: "stroke-(color:--file-type-outline)",
  light: "stroke-(color:--file-type-outline)",
  solid: "stroke-white/45",
  mono: "stroke-(color:--file-type-outline)",
};

/**
 * 字形颜色：solid 用前景色、mono 用自身的灰（在深色页面上已经足够浅）。
 * 其余变体用类型色，并在深色模式下向白色提亮：
 * 600 阶的 1px 线条在接近纯黑的页面上勉强到 3:1，
 * 而标签保留其白色文字所需的原本色阶。
 */
export const FILE_TYPE_GLYPH_CLASS: Record<FileTypeVariant, string> = {
  outline: "dark:text-[color-mix(in_oklab,currentColor_70%,white)]",
  light: "dark:text-[color-mix(in_oklab,currentColor_70%,white)]",
  solid: "text-[color:var(--file-type-glyph,var(--file-type-foreground))]",
  mono: "",
};

export const FILE_TYPE_LABEL_TEXT_CLASS: Record<FileTypeVariant, string> = {
  outline: "text-(color:--file-type-foreground)",
  light: "text-(color:--file-type-foreground)",
  solid: "max-w-[calc(200cqw/3)] text-[color:var(--file-type-glyph,var(--file-type-foreground))]",
  mono: "text-(color:--file-type-foreground)",
};

/**
 * 标签徽章：左侧探出页面边缘，读作纸张前方的缎带。
 * solid 没有缎带：文字直接以字形色横跨页面（x 4–20）。
 * 4 字符以内的标签统一字号，一排混合类型读起来整齐；
 * 更长的标签按每字符 0.8em 缩小。20px 以下徽章变大、
 * 文字转为半粗体，避免行内图标糊成一团。
 */
export const FILE_TYPE_LABEL_CLASS: Record<FileTypeVariant, string> = {
  outline: "bg-current",
  light: "bg-current",
  solid:
    "left-1/6 w-2/3 px-[3cqw] text-[length:min(20.5cqw,calc(65.6cqw/(var(--file-type-chars)*0.8)))] @max-[21px]:px-0 @max-[21px]:text-[length:min(32.5cqw,5.8px,calc(66cqw/(var(--file-type-chars)*0.9)))]",
  mono: "bg-current",
};
export type FileTypeVariant = "outline" | "solid" | "light" | "mono";
export type FileTypeSize = VariantProps<typeof fileTypeVariants>["size"];

export interface FileTypeProps extends Omit<ComponentProps<"span">, "children"> {
  /**
   * 扩展名（"pdf"、".docx"）、家族（"image"、"folder"）或 "empty"。
   * 未知扩展名渲染为带自身标签的中性文件；
   * 用 getFileType 解析文件名或 MIME 类型。
   */
  type?: FileTypeName | (string & {});
  /** mono 用主题灰替代每个类型自己的颜色 */
  variant?: FileTypeVariant;
  /** 预设盒体尺寸；className 里的 Tailwind size-* 类可覆盖 */
  size?: FileTypeSize;
  /** 替换扩展名标签，用于版本标记或文档编号 */
  label?: ReactNode;
  /** 显示家族字形而不是标签；家族类型或无标签类型本就显示字形 */
  glyph?: boolean;
  /** 在页面上绘制自定义图标（取代字形与标签）：加密锁、链接等 */
  icon?: ReactNode;
  /**
   * 标签徽章的类名，最后合并，可替换背景、圆角、内边距、字体与位置。
   * 文字是徽章的子元素，用 *:text-* 换色。
   */
  labelClassName?: string;
}
/** 家族字形：标签为形状标签与属性对象的数组 */
type FileTypeGlyphShape = [tag: "path" | "rect" | "circle", attrs: Record<string, string>];

const FILE_TYPE_GLYPHS_DATA: Record<string, FileTypeGlyphShape[]> = {
  document: [["path", { d: "M8 12h8M8 15h5.5M8 18h7" }]],
  spreadsheet: [
    ["rect", { x: "7.5", y: "11", width: "9", height: "8", rx: "1" }],
    ["path", { d: "M7.5 14.5h9M11 11v8" }],
  ],
  presentation: [
    ["rect", { x: "7", y: "11", width: "10", height: "5.5", rx: "1" }],
    ["path", { d: "m9.5 19.5 2.5-3 2.5 3" }],
  ],
  image: [
    ["path", { d: "m7 19.5 3.5-5.5 2.75 3.75 1.25-1.75 2.5 3.5Z" }],
    ["circle", { cx: "14.25", cy: "12", r: "1.25" }],
  ],
  video: [["path", { d: "M9.5 11v8l7-4Z" }]],
  audio: [
    ["path", { d: "M12.5 18v-7l3 1.5" }],
    ["circle", { cx: "10.75", cy: "18", r: "1.75" }],
  ],
  code: [["path", { d: "m10 12-3 3 3 3m4-6 3 3-3 3" }]],
  archive: [
    ["rect", { x: "7", y: "11", width: "10", height: "3", rx: "0.75" }],
    ["path", { d: "M8 14v4.5a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V14M11 16.5h2" }],
  ],
  design: [
    ["circle", { cx: "10.5", cy: "13", r: "2.5" }],
    ["rect", { x: "12", y: "14.5", width: "5", height: "5", rx: "1" }],
  ],
  executable: [
    ["rect", { x: "7.5", y: "10.75", width: "3.5", height: "3.5", rx: "0.75" }],
    ["rect", { x: "13", y: "10.75", width: "3.5", height: "3.5", rx: "0.75" }],
    ["rect", { x: "7.5", y: "16.25", width: "3.5", height: "3.5", rx: "0.75" }],
    ["rect", { x: "13", y: "16.25", width: "3.5", height: "3.5", rx: "0.75" }],
  ],
  font: [["path", { d: "M8.5 12.5V11h7v1.5M12 11v8m-1.5 0h3" }]],
  folder: [
    [
      "path",
      {
        d: "M7 12a1 1 0 0 1 1-1h2.25a1 1 0 0 1 .8.4l.9 1.1H16a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1Z",
      },
    ],
  ],
};
interface ResolvedFileType {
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

function resolveFileType(type?: string): ResolvedFileType {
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
function fileTypeAccessibleName(resolved: ResolvedFileType, label?: string): string | undefined {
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
/** 页面轮廓：16×20 单位，2 单位圆角，右上角 6 单位圆弧折角 */
const PAGE_PATH =
  "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h7.586a2 2 0 0 1 1.414.586l4.414 4.414A2 2 0 0 1 20 8.414V20a2 2 0 0 1-2 2Z";
const FOLD_PATH = "M14 2v5a1 1 0 0 0 1 1h5";
/** 折角正面：沿页面边缘描绘，永不超出页面 */
const FLAP_PATH =
  "M13.586 2a2 2 0 0 1 1.414.586l4.414 4.414A2 2 0 0 1 20 8.414V8h-5a1 1 0 0 1-1-1V2Z";

/** 笔画不随 SVG 缩放 */
const STROKE = { vectorEffect: "non-scaling-stroke" } as const;

/**
 * 类型色以内联变量注入：hex 为类型色，fill/glyph/foreground 为可选覆盖；
 * mono 用主题灰与页面色文字，双主题由 Token 自身保证
 */
function toneStyleOf(variant: FileTypeVariant, entry: ResolvedFileType["entry"]): CSSProperties {
  const toneStyle: CSSProperties & Record<string, string> = {};
  if (variant === "mono") {
    toneStyle.color = "var(--ui-muted-foreground)";
    toneStyle["--file-type-foreground"] = "var(--ui-background)";
    return toneStyle;
  }
  toneStyle.color = entry.hex;
  if (entry.fill) toneStyle["--file-type-fill"] = entry.fill;
  if (entry.glyph) toneStyle["--file-type-glyph"] = entry.glyph;
  if (entry.foreground) toneStyle["--file-type-foreground"] = entry.foreground;
  return toneStyle;
}

/** 家族字形组：深色模式下非实心字形向白色提亮（见 file-type.variants.ts） */
function FileTypeGlyph({ category, variant }: { category: string; variant: FileTypeVariant }) {
  const shapes = FILE_TYPE_GLYPHS_DATA[category];
  if (!shapes || shapes.length === 0) return null;
  return (
    <g
      data-slot="file-type-glyph"
      stroke="currentColor"
      className={cn(
        "origin-[12px_15px] scale-75 @max-[21px]:scale-100",
        FILE_TYPE_GLYPH_CLASS[variant],
      )}
    >
      {shapes.map(([tag, attrs], index) => {
        const Tag = tag;
        return <Tag key={index} {...STROKE} {...attrs} />;
      })}
    </g>
  );
}

/** 扩展名标签徽章：按字符数收缩字号，--file-type-label-* 变量都可被覆盖 */
function FileTypeLabel({
  text,
  variant,
  labelClassName,
}: {
  text: ReactNode;
  variant: FileTypeVariant;
  labelClassName?: string;
}) {
  return (
    <span
      data-slot="file-type-label"
      style={
        {
          "--file-type-chars": typeof text === "string" ? text.length : 4,
        } as CSSProperties
      }
      className={cn(
        "absolute top-(--file-type-label-y) left-[5%] flex h-(--file-type-label-h) max-w-[95%] items-center justify-center overflow-hidden rounded-[var(--file-type-radius,var(--file-type-label-radius,10cqw))] px-[var(--file-type-label-px,7cqw)] font-medium whitespace-nowrap",
        "text-[length:min(24cqw,calc((95cqw-2*var(--file-type-label-px,7cqw))/(var(--file-type-chars)*0.72)))] [--file-type-label-h:35%] [--file-type-label-y:45%]",
        // 浏览器按整像素基线绘制文字：用 round() 把徽章对齐到基线，
        // 不支持 round()/cap 的浏览器保留原始位置
        "supports-[margin:round(1cap,1px)]:mt-[calc(round(nearest,calc(var(--file-type-label-y)+(var(--file-type-label-h)+1cap)/2),1px)-var(--file-type-label-y)-(var(--file-type-label-h)+1cap)/2)]",
        "@max-[21px]:px-[4cqw] @max-[21px]:text-[length:min(32.5cqw,5.8px,calc(87cqw/(var(--file-type-chars)*0.88)))] @max-[21px]:font-semibold @max-[21px]:[--file-type-label-h:45%] @max-[21px]:[--file-type-label-y:40%]",
        "[--file-type-label-radius:10cqw]",
        "[--file-type-label-px:7cqw]",
        FILE_TYPE_LABEL_CLASS[variant],
        labelClassName,
      )}
    >
      <span
        className={cn(
          // 大写字母按自身高度裁剪（text-box），无论字体 ascent 如何都在徽章中居中
          "max-w-[min(95cqw,calc(100%+2*max(0px,var(--file-type-label-px,7cqw)-7cqw)))] shrink-0 truncate py-[0.25em] [text-box:trim-both_cap_alphabetic] @max-[21px]:max-w-full",
          FILE_TYPE_LABEL_TEXT_CLASS[variant],
        )}
      >
        {text}
      </span>
    </span>
  );
}

/** 文档页 SVG：折角正面只在 solid 变体存在；标签/图标优先时字形退位 */
function FileTypePage({
  variant,
  category,
  showGlyph,
}: {
  variant: FileTypeVariant;
  category: string;
  showGlyph: boolean;
}) {
  return (
    <svg
      data-slot="file-type-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className="absolute inset-0 size-full overflow-visible [stroke-width:var(--file-type-stroke,max(1px,2.5cqw))] [--file-type-outline:var(--file-type-border,color-mix(in_oklab,var(--ui-muted-foreground)_40%,transparent))] @max-[21px]:[--file-type-outline:var(--file-type-border,color-mix(in_oklab,var(--ui-muted-foreground)_65%,transparent))]"
    >
      <path {...STROKE} d={PAGE_PATH} className={FILE_TYPE_PAGE_CLASS[variant]} />
      {variant === "solid" ? <path d={FLAP_PATH} className="fill-white/30 stroke-none" /> : null}
      <path {...STROKE} d={FOLD_PATH} className={FILE_TYPE_FOLD_CLASS[variant]} />
      {showGlyph ? <FileTypeGlyph category={category} variant={variant} /> : null}
    </svg>
  );
}

/** 自定义图标槽：消费方图标取代字形与标签（加密锁、链接等） */
function FileTypeCustomIcon({
  variant,
  children,
}: {
  variant: FileTypeVariant;
  children: ReactNode;
}) {
  return (
    <span
      data-slot="file-type-custom-icon"
      aria-hidden="true"
      className={cn(
        "absolute top-[62.5%] left-1/2 flex size-[37.5cqw] -translate-1/2 items-center justify-center @max-[21px]:size-[50cqw] [&>svg]:size-full",
        FILE_TYPE_GLYPH_CLASS[variant],
      )}
    >
      {children}
    </span>
  );
}

/** 内容三态裁决：null/空串隐藏标签，图标优先于标签，glyph 优先于两者 */
function contentOf(resolved: ResolvedFileType, props: FileTypeProps) {
  const { label, glyph, icon } = props;
  // null 与空字符串一样隐藏标签，?? 会回落到扩展名标签
  const text = label !== undefined ? label : resolved.label;
  const hasText = text !== undefined && text !== null && text !== "";
  const hasIcon = icon !== undefined && icon !== null && icon !== false;
  const showLabel = Boolean(hasText) && !glyph && !hasIcon;
  return { text: hasText ? text : null, hasIcon, showLabel };
}
export const FileType = ({
  type,
  variant = "outline",
  size = "default",
  label,
  glyph,
  icon,
  labelClassName,
  className,
  style,
  ...props
}: FileTypeProps) => {
  const resolved = resolveFileType(type);
  const { text, hasIcon, showLabel } = contentOf(resolved, { label, glyph, icon });
  const name = fileTypeAccessibleName(
    resolved,
    typeof label === "string" && label !== "" ? label : undefined,
  );

  return (
    <span
      // 组件是一枚带类型名的装饰图标：img 角色提供语义，无原生等价元素
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- svg 不是文档级 img 元素，role=img 的 span 才能同时承载标签徽章子结构
      role="img"
      aria-label={name}
      data-slot="file-type"
      data-type={resolved.type}
      data-category={resolved.category}
      data-variant={variant}
      data-size={size}
      className={cn(fileTypeVariants({ size }), className)}
      style={{ ...toneStyleOf(variant, resolved.entry), ...style }}
      {...props}
    >
      <FileTypePage
        variant={variant}
        category={resolved.category}
        showGlyph={!showLabel && !hasIcon}
      />
      {hasIcon ? <FileTypeCustomIcon variant={variant}>{icon}</FileTypeCustomIcon> : null}
      {showLabel ? (
        <FileTypeLabel text={text} variant={variant} labelClassName={labelClassName} />
      ) : null}
    </span>
  );
};
