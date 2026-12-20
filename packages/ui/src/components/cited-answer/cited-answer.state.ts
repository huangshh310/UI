import { useCallback, useEffect, useRef, useState } from "react";

export function useQuoteCopy(copySuccess: string, copyFailure: string) {
  const [notice, setNotice] = useState("");
  const attempt = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const cancel = useCallback(() => {
    attempt.current++;
    clearTimeout(timer.current);
  }, []);
  useEffect(() => cancel, [cancel]);
  const reset = useCallback(() => {
    cancel();
    setNotice("");
  }, [cancel]);
  const copy = useCallback(
    async (text: string) => {
      cancel();
      const current = attempt.current;
      let message = copySuccess;
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        message = copyFailure;
      }
      // 来源切换、重试或卸载后忽略先前的异步结果。
      if (current !== attempt.current) return;
      setNotice(message);
      timer.current = setTimeout(reset, 1800);
    },
    [cancel, reset, copySuccess, copyFailure],
  );
  return { notice, copy, reset };
}
