/**
 * 逐字显示的状态逻辑：记录当前显示到第几个字符，按固定间隔推进，并在需要时播放按键音。
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { createKeySound } from "./key-sound.js";

const prefersReducedMotion = () =>
  typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

interface TypewriterOptions {
  label: string;
  charDuration: number;
  autoStart: boolean;
  sound: boolean;
  onComplete?: (() => void) | undefined;
}

/** 管理按键音效播放器的生命周期，卸载或关闭音效时释放音频上下文 */
const useKeySoundPlayer = (enabled: boolean) => {
  const enabledRef = useRef(enabled);
  const playerRef = useRef<ReturnType<typeof createKeySound> | null>(null);

  useEffect(() => {
    enabledRef.current = enabled;
    if (!enabled && playerRef.current) {
      playerRef.current.close();
      playerRef.current = null;
    }
  });

  useEffect(
    () => () => {
      playerRef.current?.close();
      playerRef.current = null;
    },
    [],
  );

  const unlock = () => {
    if (!enabledRef.current) return;
    playerRef.current ??= createKeySound();
    playerRef.current.unlock();
  };

  const playIfVisible = (char: string | undefined) => {
    if (!enabledRef.current || !char || /\s/.test(char)) return;
    playerRef.current ??= createKeySound();
    playerRef.current.play();
  };

  return { unlock, playIfVisible };
};

const startTypingTimer = (
  chars: string[],
  charDuration: number,
  playChar: (ch: string | undefined) => void,
  onStep: (count: number) => void,
  onDone: () => void,
) => {
  if (prefersReducedMotion() || chars.length === 0) {
    const t = setTimeout(() => {
      onStep(chars.length);
      onDone();
    }, 0);
    return () => clearTimeout(t);
  }
  let count = 0;
  const timer = setInterval(() => {
    count += 1;
    playChar(chars[count - 1]);
    onStep(count);
    if (count >= chars.length) {
      clearInterval(timer);
      onDone();
    }
  }, charDuration);
  return () => clearInterval(timer);
};

export const useTypewriter = ({
  label,
  charDuration,
  autoStart,
  sound,
  onComplete,
}: TypewriterOptions) => {
  const chars = useMemo(() => Array.from(label), [label]);
  const [visible, setVisible] = useState(autoStart ? 0 : chars.length);
  const [run, setRun] = useState(autoStart ? 1 : 0);
  const [typing, setTyping] = useState(autoStart);
  const onCompleteRef = useRef(onComplete);
  const soundPlayer = useKeySoundPlayer(sound);
  const playCharRef = useRef(soundPlayer.playIfVisible);

  useEffect(() => {
    onCompleteRef.current = onComplete;
    playCharRef.current = soundPlayer.playIfVisible;
  });

  useEffect(() => {
    if (run === 0) return undefined;
    return startTypingTimer(
      chars,
      charDuration,
      (ch) => playCharRef.current(ch),
      setVisible,
      () => {
        setTyping(false);
        onCompleteRef.current?.();
      },
    );
  }, [run, chars, charDuration]);

  const start = () => {
    if (prefersReducedMotion()) {
      setVisible(chars.length);
      setTyping(false);
      onCompleteRef.current?.();
      return;
    }
    soundPlayer.unlock();
    setVisible(0);
    setTyping(true);
    setRun((current) => current + 1);
  };

  return { text: run === 0 ? label : chars.slice(0, visible).join(""), typing, start };
};
