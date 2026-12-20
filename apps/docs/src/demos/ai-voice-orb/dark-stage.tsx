"use client";

/**
 * 示例：AiVoiceOrb 曜石夜场模式，展现深色声场下的液态云雾光晕与声纹涟漪。
 */
import { AiVoiceOrb } from "@matt-ui/ui/catalog";

export default function AiVoiceOrbDarkStageDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col items-center rounded-[26px] border border-solid border-white/10 bg-neutral-950 px-6 py-4 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)]">
      <AiVoiceOrb theme="dark" />
    </div>
  );
}
