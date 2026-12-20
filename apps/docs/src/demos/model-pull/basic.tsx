"use client";

import { ModelPull, type ModelPullPhase } from "@matt-ui/motion";
import { useEffect, useState } from "react";
import { buildPullLayers, PULL_MODEL } from "./data";

const PHASES: { id: ModelPullPhase; label: string }[] = [
  { id: "pulling", label: "拉取中" },
  { id: "verifying", label: "校验中" },
  { id: "loading", label: "载入显存" },
  { id: "ready", label: "已就绪" },
  { id: "failed", label: "失败" },
];

function usePullSimulation() {
  const [phase, setPhase] = useState<ModelPullPhase>("pulling");
  const [prog, setProg] = useState(0.58);
  const [loaded, setLoaded] = useState(0.68);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => {
      if (phase === "pulling" && prog < 0.96) return setProg((p) => Math.min(1, p + 0.16));
      if (phase === "pulling") return setPhase("verifying");
      if (phase === "verifying") {
        setPhase("loading");
        setLoaded(0.35);
        return;
      }
      if (phase === "loading" && loaded < 0.96) return setLoaded((l) => Math.min(1, l + 0.32));
      setPhase("ready");
      setPlaying(false);
    }, 500);
    return () => clearInterval(t);
  }, [playing, phase, prog, loaded]);

  const selectPhase = (id: ModelPullPhase) => {
    setPlaying(false);
    setPhase(id);
    setProg(0.58);
    setLoaded(0.68);
  };
  const replay = () => {
    setPhase("pulling");
    setProg(0.18);
    setLoaded(0);
    setPlaying(true);
  };
  return { phase, prog, loaded, playing, selectPhase, replay };
}

export default function ModelPullBasicDemo() {
  const s = usePullSimulation();
  const [notice, setNotice] = useState("");

  return (
    <div className="mx-auto grid w-full max-w-[540px] gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <fieldset aria-label="切换拉取阶段" className="m-0 flex flex-wrap gap-1.5 border-0 p-0">
          {PHASES.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={s.phase === item.id}
              onClick={() => {
                s.selectPhase(item.id);
                setNotice("");
              }}
              className="cursor-pointer rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background"
            >
              {item.label}
            </button>
          ))}
        </fieldset>
        <button
          type="button"
          onClick={() => {
            setNotice("");
            s.replay();
          }}
          className="cursor-pointer rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground hover:bg-accent"
        >
          {s.playing ? "演进中…" : "重放演进"}
        </button>
      </div>
      <ModelPull
        model={PULL_MODEL}
        layers={buildPullLayers(s.phase, s.prog)}
        phase={s.phase}
        speed={s.phase === "pulling" ? 164 * 1024 * 1024 : undefined}
        eta={s.phase === "pulling" ? Math.max(2, Math.round((1 - s.prog) * 32)) : undefined}
        loaded={s.phase === "loading" ? s.loaded : undefined}
        error={s.phase === "failed" ? "分片 2/3 摘要不匹配" : undefined}
        onRun={() => setNotice("已启动本地推理会话：Qwen 2.5 14B Instruct")}
        onRetry={s.replay}
        surface="clean"
      />
      {notice && <p className="m-0 text-xs text-muted-foreground">{notice}</p>}
    </div>
  );
}
