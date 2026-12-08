/**
 * FileType 组件目录的出口。
 */
export { FileType } from "./file-type.js";
export { FILE_TYPE_CATEGORIES, getFileType, getFileTypeCategory } from "./file-type-resolve.js";
export type {
  FileTypeCategory,
  FileTypeExtensionName,
  FileTypeName,
  FileTypeProps,
  FileTypeSize,
  FileTypeVariant,
} from "./file-type.types.js";
export { fileTypeVariants } from "./file-type.variants.js";
