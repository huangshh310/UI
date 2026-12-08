/**
 * FileType 的样式定义。
 *
 * CSS 变量架构（全部由根节点读取）：
 *
 *   --file-type-size        盒体边长，由 size 设置
 *   --file-type-stroke      笔画宽度；默认 40px 以下 1px，之后按比例
 *   --file-type-border      outline/light/mono 的页面描边色；
 *                           默认 muted-foreground 40%，20px 以下加深到 65%
 *   --file-type-fill        solid 页面填充；默认为类型色
 *   --file-type-glyph       solid 中的字形、自定义图标与标签色；默认为前景色
 *   --file-type-foreground  标签文字色（solid 中也是字形色）
 *   --file-type-radius      标签圆角
 *
 * 根节点是 inline-size 容器，内部一切以 cqw 相对它度量，
 * 所以一个普通的尺寸类（size-20、size-full）会让标签和笔画
 * 随盒体等比缩放，而不只是缩放盒体本身。
 */
import { cva } from "class-variance-authority";
import type { FileTypeVariant } from "./file-type.types.js";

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
