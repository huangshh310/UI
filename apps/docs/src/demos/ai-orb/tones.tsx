"use client";

/**
 * 示例：AiOrb 多色温主题与尺寸阶梯画廊（signal / emerald / amber / mono）。
 */
import { AiOrb } from "@matt-ui/motion";

const TONES = [
  { tone: "signal" as const, title: "晴空蓝银", subtitle: "默认语义 · 语音聆听" },
  { tone: "emerald" as const, title: "翡翠声场", subtitle: "实时播报 · 已连接" },
  { tone: "amber" as const, title: "暖珀微光", subtitle: "待确认 · 深度检索" },
  { tone: "mono" as const, title: "钛黑石墨", subtitle: "极简静默 · 待命态" },
];

export default function AiOrbTonesDemo() {
  return (
    <div className="grid w-full max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
      {TONES.map((item) => (
        <div
          key={item.tone}
          className="flex flex-col items-center gap-3 rounded-2xl border border-solid border-border/80 bg-card px-3 py-5 text-center shadow-xs dark:border-white/10"
        >
          <AiOrb state="thinking" variant="aurora" tone={item.tone} size="lg" />
          <div className="space-y-0.5">
            <div className="text-xs font-semibold text-foreground">{item.title}</div>
            <div className="text-[11px] text-muted-foreground">{item.subtitle}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
