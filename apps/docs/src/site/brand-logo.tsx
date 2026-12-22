/**
 * 站点品牌标志：极简单色几何徽标，随浅色与深色主题自动切换，无紫色视觉割裂。
 */
export const BrandLogo = ({ className = "size-7" }: { className?: string }) => (
  <span
    aria-hidden="true"
    className={`relative inline-flex shrink-0 items-center justify-center rounded-[8px] bg-foreground text-background shadow-xs ${className}`}
  >
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2">
      <path d="M5 17V7l4.5 5.5L14 7v10" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M18.5 7v10" strokeLinecap="round" />
    </svg>
  </span>
);
