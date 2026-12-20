import { cn } from "@matt-ui/utils";
import { Check, X } from "lucide-react";
import type { ComposerState } from "./chat-composer.state.js";
import { chatButton, chatIconButton, chatSendButton } from "./chat-composer.variants.js";

const bars = Array.from({ length: 16 }, (_, i) => (
  <span
    key={i}
    className="w-[2.5px] shrink-0 rounded-full bg-current"
    style={{
      height: 3 + Math.round(17 * Math.abs(Math.sin(i * 0.43) * Math.cos(i * 1.9))),
      animationDelay: `calc(var(--ui-duration-slow) * ${-i / 8})`,
    }}
  />
));

export function ComposerVoice({ state }: { state: ComposerState }) {
  const { labels } = state;
  return (
    <>
      <span
        aria-hidden
        data-slot="composer-voice"
        className="mx-[6px] flex h-7 min-w-0 items-center justify-end gap-[3.5px] overflow-hidden text-[oklch(from_var(--ui-info,var(--primary))_0.62_0.16_250)]"
      >
        {bars}
      </span>
      <button
        type="button"
        aria-label={labels.discardVoice}
        className={cn(chatButton, chatIconButton, "ring-1 ring-border")}
        onClick={() => state.finish(false)}
      >
        <X size={19} />
      </button>
      <button
        type="button"
        aria-label={labels.useVoice}
        className={cn(chatButton, chatSendButton, "ml-[2px]")}
        onClick={() => state.finish(true)}
      >
        <Check size={19} />
      </button>
    </>
  );
}
