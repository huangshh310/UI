import { useCallback, useEffect, useRef, useState } from "react";

export function useQuoteCopy() {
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
      let message = "已复制引文";
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        message = "复制失败，请手动复制引文";
      }
      // 来源切换、重试或卸载后忽略先前的异步结果。
      if (current !== attempt.current) return;
      setNotice(message);
      timer.current = setTimeout(reset, 1800);
    },
    [cancel, reset],
  );
  return { notice, copy, reset };
}
