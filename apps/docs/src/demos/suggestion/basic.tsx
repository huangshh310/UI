"use client";

/**
 * 示例：Suggestions 置于助手回答末尾的 C 端轻量追问胶囊条。
 */
import { Suggestion, Suggestions } from "@matt-ui/ui";
import { Compass, Moon, Utensils } from "lucide-react";
import { useState } from "react";

export default function SuggestionBasicDemo() {
  const [picked, setPicked] = useState<string | null>(null);

  return (
    <div className="flex w-full max-w-2xl flex-col gap-3.5">
      <p className="m-0 text-[14px] leading-relaxed text-foreground/90">
        周六下午推荐从南禅寺水路阁一路慢行至哲学之道，傍晚 17:30 进入永观堂欣赏夜枫倒影。
      </p>
      <Suggestions>
        <Suggestion
          suggestion="帮我把永观堂夜枫和周边晚餐的时间精确排到半小时粒度"
          variant="signal"
          icon={<Moon aria-hidden="true" className="size-3.5" />}
          badge="推荐"
          onSelect={setPicked}
        >
          细化夜枫与晚餐时段
        </Suggestion>
        <Suggestion
          suggestion="换一条避开旅游团、适合安静散步的小众红叶路线"
          icon={<Compass aria-hidden="true" className="size-3.5" />}
          onSelect={setPicked}
        >
          换人更少的小众路线
        </Suggestion>
        <Suggestion
          suggestion="推荐沿途步行 10 分钟内不用排长队的手冲咖啡馆"
          variant="ghost"
          icon={<Utensils aria-hidden="true" className="size-3.5" />}
          onSelect={setPicked}
        >
          沿途顺路咖啡馆
        </Suggestion>
      </Suggestions>
      {picked && (
        <div className="rounded-xl border border-solid border-border/75 bg-muted/35 px-3 py-2 text-xs text-muted-foreground dark:border-white/10">
          已填入追问：<span className="text-foreground">{picked}</span>
        </div>
      )}
    </div>
  );
}
