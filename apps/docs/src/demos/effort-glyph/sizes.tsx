/**
 * 示例：EffortGlyph 的尺寸阶梯、着色语义与具名超标档。
 * count=5 时标尺拉长、整像素步进依然锐利；xhigh/ultra/max 全部填满。
 */
import { EffortGlyph } from "@matt-ui/ui";

const EffortGlyphSizes = () => (
  <div className="flex flex-col items-center gap-5">
    <div className="flex flex-wrap items-end justify-center gap-6">
      {(["xs", "sm", "md"] as const).map((size) => (
        <span key={size} className="flex flex-col items-center gap-1.5">
          <EffortGlyph level="medium" size={size} count={5} className="text-foreground" />
          <span className="font-mono text-xs text-muted-foreground">{size} · 5 档</span>
        </span>
      ))}
    </div>
    <div className="flex flex-wrap items-center justify-center gap-6">
      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <EffortGlyph level="high" tone="muted" /> muted
      </span>
      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <EffortGlyph level="high" tone="signal" /> signal
      </span>
      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <EffortGlyph level="xhigh" count={5} className="text-foreground" /> xhigh
      </span>
      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <EffortGlyph level="max" count={5} className="text-foreground" /> max
      </span>
    </div>
  </div>
);

export default EffortGlyphSizes;
