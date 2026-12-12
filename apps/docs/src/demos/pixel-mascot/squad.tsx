"use client";

/**
 * 示例：PixelMascot 的眨眼相位错开与情绪切换交互。
 * 八只不同角色的吉祥物并排工作：角色按团子→猫咪→幽灵→机器人轮转，
 * 眨眼节拍按名字 hash 错开，肉眼可见不会同步眨眼；
 * 点击任意卡片在 idle/working/happy 之间轮换它的情绪。
 */
import { PixelMascot } from "@matt-ui/ui";
import { useState } from "react";

const NAMES = ["松果", "年糕", "栗子", "团子", "芝麻", "豆沙", "花卷", "汤圆"] as const;
const CHARACTERS = ["blob", "cat", "ghost", "bot"] as const;
const ROTATION = ["idle", "working", "happy"] as const;

type Mood = (typeof ROTATION)[number];

export default function PixelMascotSquadDemo() {
  const [moods, setMoods] = useState<Mood[]>(() =>
    NAMES.map((_, i) => (i % 2 ? "working" : "idle")),
  );

  const rotate = (index: number) =>
    setMoods((prev) =>
      prev.map((mood, i) => {
        if (i !== index) return mood;
        const next = (ROTATION.indexOf(mood) + 1) % ROTATION.length;
        return ROTATION[next] ?? "idle";
      }),
    );

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-3">
      <div className="grid w-full grid-cols-4 gap-2">
        {NAMES.map((name, index) => (
          <button
            key={name}
            type="button"
            onClick={() => rotate(index)}
            className="flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl border border-solid border-border/80 bg-card py-3.5 transition-colors outline-none hover:bg-secondary/60 focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset dark:border-white/10"
          >
            <PixelMascot
              character={CHARACTERS[index % CHARACTERS.length] ?? "blob"}
              mood={moods[index] ?? "idle"}
              size={36}
              label={`${name}（${moods[index]}）`}
            />
            <span className="text-xs text-foreground">{name}</span>
            <span className="font-mono text-[10px] text-muted-foreground">{moods[index]}</span>
          </button>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        观察几秒：八只吉祥物的眨眼各自错开；点击卡片轮换情绪
      </p>
    </div>
  );
}
