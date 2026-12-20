/**
 * 示例：EffortGlyph 的档位标尺。
 * 递增竖条填充到当前档位：off 全部未点亮，low/medium/high 逐级点亮，
 * ultra 等超出标尺的具名档全部实心。
 */
import { EffortGlyph } from "@matt-ui/ui";

const LEVELS = ["off", "low", "medium", "high", "ultra"] as const;

const EffortGlyphBasic = () => (
  <div className="flex flex-wrap items-end justify-center gap-6">
    {LEVELS.map((level) => (
      <span key={level} className="flex flex-col items-center gap-1.5">
        <EffortGlyph level={level} className="text-foreground" />
        <span className="font-mono text-xs text-muted-foreground">{level}</span>
      </span>
    ))}
  </div>
);

export default EffortGlyphBasic;
