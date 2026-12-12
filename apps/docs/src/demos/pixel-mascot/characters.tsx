"use client";

/**
 * 示例：四个原创角色的对照。
 * 团子 / 猫咪 / 幽灵 / 机器人共享情绪、动画与五官区，只切换轮廓与配色。
 */
import { PixelMascot } from "@matt-ui/ui";

const CHARACTERS = [
  { character: "blob", name: "团子", note: "奶油黄 · 默认" },
  { character: "cat", name: "猫咪", note: "珊瑚橘 · 立耳" },
  { character: "ghost", name: "幽灵", note: "雾紫 · 锯齿下摆" },
  { character: "bot", name: "机器人", note: "薄荷绿 · 天线" },
] as const;

export default function PixelMascotCharactersDemo() {
  return (
    <div className="grid w-full max-w-xl grid-cols-2 gap-2 sm:grid-cols-4">
      {CHARACTERS.map(({ character, name, note }) => (
        <div
          key={character}
          className="flex flex-col items-center gap-2 rounded-2xl border border-solid border-border/80 bg-card px-2 py-4 dark:border-white/10"
        >
          <PixelMascot character={character} mood="idle" size={40} label={name} />
          <span className="text-xs text-foreground">{name}</span>
          <span className="text-center font-mono text-[10px] text-muted-foreground">{note}</span>
        </div>
      ))}
    </div>
  );
}
