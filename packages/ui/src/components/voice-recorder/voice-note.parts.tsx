/**
 * VoiceNote 的滚动数字滚轮、38×7 点阵波形滑块与逐词同步逐字稿部件。
 */
import { cn } from "@matt-ui/utils";
import type { KeyboardEvent } from "react";
import {
  VN_CENTER_ROW,
  VN_COLS,
  VN_ROWS,
  vnFormatTime,
  vnNeedsWordSpace,
  vnPeakReach,
} from "./voice-note.model.js";
import type { VoiceNoteWord } from "./voice-note.types.js";
import { vnSlider, vnTranscriptBody, vnTranscriptWrap } from "./voice-note.variants.js";

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

function DigitReel({ digit }: { digit: number }) {
  return (
    <span className="relative inline-block h-[1.2em] w-[0.62em] overflow-hidden leading-[1.2em]">
      <span
        className="flex flex-col transition-transform duration-(--ui-duration-normal) ease-out motion-reduce:transition-none"
        style={{ transform: `translateY(${-digit * 1.2}em)` }}
      >
        {DIGITS.map((d) => (
          <span key={d} className="block h-[1.2em] leading-[1.2em] text-center">
            {d}
          </span>
        ))}
      </span>
    </span>
  );
}

/** 纯 CSS GPU 滚动数字文本（数字字符按纵列平滑滚动，非数字字符静态渲染） */
export function VoiceNoteRollingText({ text, className }: { text: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap leading-[1.2em] tabular-nums",
        className,
      )}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex items-center leading-[1.2em]">
        {Array.from(text).map((char, idx) =>
          char >= "0" && char <= "9" ? (
            <DigitReel key={idx} digit={Number(char)} />
          ) : (
            <span key={idx} className="inline-flex h-[1.2em] items-center leading-[1.2em]">
              {char}
            </span>
          ),
        )}
      </span>
    </span>
  );
}

interface WaveformSliderProps {
  peaks: readonly number[];
  time: number;
  duration: number;
  disabled: boolean;
  ariaLabel: string;
  onSeek: (seconds: number) => void;
}

function handleSliderKey(
  event: KeyboardEvent<HTMLInputElement>,
  time: number,
  duration: number,
  onSeek: (seconds: number) => void,
) {
  if (event.key === "ArrowRight") {
    event.preventDefault();
    onSeek(time + 2);
  } else if (event.key === "ArrowLeft") {
    event.preventDefault();
    onSeek(time - 2);
  } else if (event.key === "Home") {
    event.preventDefault();
    onSeek(0);
  } else if (event.key === "End") {
    event.preventDefault();
    onSeek(duration);
  }
}

function WaveformDotGrid({ peaks, progress }: { peaks: readonly number[]; progress: number }) {
  return (
    <>
      {peaks.map((peak, col) => {
        const reach = vnPeakReach(peak);
        const played = (col + 0.5) / VN_COLS <= progress;
        return Array.from({ length: VN_ROWS }, (_, row) => {
          const lit = Math.abs(row - VN_CENTER_ROW) <= reach;
          const opacity = !lit ? 0.07 : played ? 1 : 0.28;
          return (
            <span
              key={`${col}-${row}`}
              aria-hidden="true"
              className="h-[3px] w-[3px] rounded-full bg-foreground transition-opacity duration-(--ui-duration-fast) motion-reduce:transition-none"
              style={{ opacity }}
            />
          );
        });
      })}
    </>
  );
}

export function VoiceNoteWaveform({
  peaks,
  time,
  duration,
  disabled,
  ariaLabel,
  onSeek,
}: WaveformSliderProps) {
  const progress = duration > 0 ? Math.min(1, Math.max(0, time / duration)) : 0;

  return (
    <div
      data-slot="voice-note-waveform"
      className={cn(
        vnSlider,
        "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring",
      )}
      style={{
        gridTemplateColumns: `repeat(${VN_COLS}, 3px)`,
        gridTemplateRows: `repeat(${VN_ROWS}, 3px)`,
        gridAutoFlow: "column",
        rowGap: "1.5px",
      }}
    >
      <WaveformDotGrid peaks={peaks} progress={progress} />
      <input
        type="range"
        min={0}
        max={Math.max(0.1, duration)}
        step={0.1}
        value={time}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-valuemin={0}
        aria-valuemax={Math.round(duration)}
        aria-valuenow={Math.round(time)}
        aria-valuetext={`${vnFormatTime(time)} / ${vnFormatTime(duration)}`}
        className="absolute inset-0 m-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
        onChange={(e) => onSeek(Number(e.currentTarget.value))}
        onKeyDown={(e) => {
          if (!disabled) handleSliderKey(e, time, duration, onSeek);
        }}
      />
    </div>
  );
}

export function VoiceNoteTranscript({
  id,
  open,
  words,
  time,
  ariaLabel,
}: {
  id: string;
  open: boolean;
  words: readonly VoiceNoteWord[];
  time: number;
  ariaLabel: string;
}) {
  return (
    <div
      id={id}
      data-slot="voice-note-transcript"
      aria-hidden={!open}
      className={cn(
        vnTranscriptWrap,
        open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
      )}
    >
      <div className="min-h-0 overflow-hidden">
        <p aria-label={ariaLabel} className={cn("m-0", vnTranscriptBody)}>
          {words.map((item, index) => {
            const prev = index > 0 ? words[index - 1]?.word : undefined;
            const spoken = time > 0 && item.at <= time + 0.05;
            return (
              <span
                key={`${index}-${item.at}`}
                data-spoken={spoken ? "true" : undefined}
                className={cn(
                  "transition-colors duration-(--ui-duration-normal) motion-reduce:transition-none",
                  spoken ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {prev && vnNeedsWordSpace(prev, item.word) ? " " : ""}
                {item.word}
              </span>
            );
          })}
        </p>
      </div>
    </div>
  );
}
