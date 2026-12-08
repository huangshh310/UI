// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
/**
 * IconStack：分层等距图标插画容器。
 *
 * 用 SVG 绘制三片错落的等距层片与地面投影，把任意子内容
 * （图标、徽标、状态圆点）投影叠加到最上层，无需外部图片即可给
 * 空态、列表行与功能卡片提供比扁平图标更强的立体感。
 *
 * 交互约定：内容槽带有投影变换且禁止指针事件，只承载装饰内容；
 * 可交互内容应放在容器之外。纯装饰场景由使用方加 aria-hidden。
 */

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { type ComponentProps } from "react";

export const iconStackVariants = cva(
  "relative text-foreground **:data-[slot=icon-stack-layer]:fill-background",
  {
    variants: {
      size: {
        sm: "h-16 w-14",
        md: "h-20 w-18",
        lg: "h-28 w-24",
      },
      tone: {
        neutral: "text-foreground",
        primary: "text-primary",
        success: "text-success",
        warning: "text-warning",
      },
    },
    defaultVariants: {
      size: "md",
      tone: "neutral",
    },
  },
);
export type IconStackSize = "sm" | "md" | "lg";
export type IconStackTone = "neutral" | "primary" | "success" | "warning";

export interface IconStackProps extends ComponentProps<"div"> {
  /** 尺寸规格；保持 72×81 的等距投影比例 */
  size?: IconStackSize;
  /** 描边与投影的语义色调；内容图标默认保持 muted-foreground，需着色时给子元素自己的类名 */
  tone?: IconStackTone;
}
/** 内容图标在画框中的落点：最上层层片顶面中心对应的百分比坐标 */
const CONTENT_POSITION = {
  "--icon-stack-content-x": "71%",
  "--icon-stack-content-y": "58%",
} as React.CSSProperties;

/**
 * 单片等距层：两条路径分别构成侧棱与顶面，currentColor 细描边，
 * 填充由容器上的 fill-background 选择器统一赋予，靠底色遮挡下层制造厚度。
 * active 层位于栈顶，描边稍重以承接内容图标。
 */
const IconStackLayer = ({
  active = false,
  opacity,
  x = 0,
  y = 0,
}: {
  active?: boolean;
  opacity: string;
  x?: number;
  y?: number;
}) => (
  <g opacity={opacity} transform={`translate(${x} ${y})`}>
    <path
      data-slot="icon-stack-layer"
      d="M42.2538 2.046C41.4408 1.6325 40.3965 1.6677 39.2612 2.2424L7.9616 18.1934C5.3895 19.5039 3.301 23.1064 3.301 26.2322V64.3226C3.301 66.0677 3.9458 67.2943 4.962 67.8199L1.8363 66.229C0.8201 65.7104 0.1753 64.4771 0.1753 62.732V24.6412C0.1753 21.5085 2.2638 17.913 4.8359 16.6024L36.1355 0.6515C37.2778 0.0698 38.322 0.0416 39.128 0.4551L42.2538 2.046Z"
      stroke="currentColor"
      strokeOpacity={active ? "0.3" : "0.2"}
      strokeWidth="0.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      data-slot="icon-stack-layer"
      d="M42.2545 2.0456C43.2707 2.5643 43.9155 3.7979 43.9155 5.543V43.6337C43.9155 46.7665 41.827 50.3616 39.2549 51.6722L7.9554 67.6235C6.813 68.2052 5.7687 68.2331 4.9628 67.8196C3.9465 67.301 3.3018 66.0673 3.3018 64.3222V26.2318C3.3018 23.0991 5.3903 19.5036 7.9624 18.193L39.2619 2.2421C40.4043 1.6604 41.4486 1.6321 42.2545 2.0456Z"
      stroke="currentColor"
      strokeOpacity={active ? "0.3" : "0.2"}
      strokeWidth="0.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </g>
);

export const IconStack = ({ size, tone, className, style, children, ...props }: IconStackProps) => (
  <div
    data-slot="icon-stack"
    data-size={size ?? "md"}
    data-tone={tone ?? "neutral"}
    className={cn(iconStackVariants({ size, tone }), className)}
    style={{ ...CONTENT_POSITION, ...style }}
    {...props}
  >
    <svg
      aria-hidden="true"
      viewBox="0 0 72 81"
      fill="none"
      className="h-full w-full overflow-visible"
    >
      {/* 地面投影：跟随容器文字色的一层低透明模糊椭圆 */}
      <ellipse
        cx="36"
        cy="76"
        rx="30"
        ry="7"
        fill="currentColor"
        fillOpacity="0.055"
        className="blur-[4px]"
      />

      {/* 三片层板向右下错位抬升，越靠上越实；顶层承接内容图标 */}
      <IconStackLayer opacity="0.4" />
      <IconStackLayer opacity="0.6" x={13.65} y={6.04} />
      <IconStackLayer opacity="0.8" x={27.32} y={12.08} active />
    </svg>

    {children ? (
      <div
        data-slot="icon-stack-content"
        className="pointer-events-none absolute top-[var(--icon-stack-content-y)] left-[var(--icon-stack-content-x)] flex -translate-x-1/2 -translate-y-1/2 scale-x-90 -skew-y-26 items-center justify-center text-muted-foreground"
      >
        {children}
      </div>
    ) : null}
  </div>
);
