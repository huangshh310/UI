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
import { cn } from "@matt-ui/utils";
import type { CSSProperties, ReactNode } from "react";
import { FILE_TYPE_GLYPHS_DATA } from "./file-type-glyphs-data.js";
import { fileTypeAccessibleName, resolveFileType } from "./file-type-resolve.js";
import type { ResolvedFileType } from "./file-type-resolve.js";
import type { FileTypeProps, FileTypeVariant } from "./file-type.types.js";
import {
  FILE_TYPE_FOLD_CLASS,
  FILE_TYPE_GLYPH_CLASS,
  FILE_TYPE_LABEL_CLASS,
  FILE_TYPE_LABEL_TEXT_CLASS,
  FILE_TYPE_PAGE_CLASS,
  fileTypeVariants,
} from "./file-type.variants.js";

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
