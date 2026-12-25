"use client";

import { ComputerUse, type ComputerUseControl } from "@matt-ui/motion";
import { ArrowRight, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import {
  advanceWizardFrame,
  INITIAL_WIZARD_STATE,
  SETUP_DEMO_FRAMES,
  STUDIO_BROWSER_AGENT,
  STUDIO_SETUP_URL,
  STUDIO_TONE_OPTIONS,
  type StudioTone,
  type WizardWalkthroughState,
} from "./data";

const FRAME_INTERVAL_MS = 2200;

function StepIndicators({ activeIndex }: { activeIndex: number }) {
  return (
    <div className="mb-2 flex items-center justify-center gap-1.5" aria-hidden="true">
      {[0, 1, 2].map((idx) => (
        <span
          key={idx}
          className={
            idx === activeIndex
              ? "h-[2.5px] w-4 rounded-full bg-foreground transition-all"
              : "h-[2.5px] w-2.5 rounded-full bg-border-strong transition-all"
          }
        />
      ))}
    </div>
  );
}

function StudioNameInput({
  companyName,
  onNameChange,
  onAddAlias,
}: {
  companyName: string;
  onNameChange: (value: string) => void;
  onAddAlias: () => void;
}) {
  return (
    <div className="relative mt-2.5 w-full max-w-[236px]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-1.5 rounded-[12px] bg-gradient-to-r from-palette-cyan/20 via-palette-purple/15 to-palette-pink/20 blur-md"
      />
      <div className="relative flex items-center gap-1 rounded-[8px] border border-border-strong bg-card px-2 py-1 shadow-xs">
        <input
          type="text"
          aria-label="工作室名称"
          value={companyName}
          onChange={(event) => onNameChange(event.target.value)}
          placeholder="输入工作室名称"
          className="min-w-0 flex-1 border-0 bg-transparent text-[11px] leading-4 text-foreground outline-none placeholder:text-muted-foreground"
        />
        <button
          type="button"
          aria-label="补充简称"
          onClick={onAddAlias}
          className="inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-[4px] border-0 bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <Plus size={10} strokeWidth={2.2} aria-hidden="true" />
        </button>
        <span
          aria-hidden="true"
          className="inline-flex size-4 shrink-0 items-center justify-center rounded-[4px] bg-muted-foreground/65 text-primary-foreground"
        >
          <ArrowRight size={9} strokeWidth={2.4} />
        </span>
      </div>
    </div>
  );
}

function ToneSegmentedSelector({
  tone,
  onToneChange,
}: {
  tone: StudioTone;
  onToneChange: (tone: StudioTone) => void;
}) {
  return (
    <div className="mt-1.5 inline-flex items-center rounded-[6px] border border-border bg-secondary/75 p-0.5">
      {STUDIO_TONE_OPTIONS.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={tone === option.id}
          onClick={() => onToneChange(option.id)}
          className={
            tone === option.id
              ? "cursor-pointer rounded-[4px] border-0 bg-card px-1.5 py-0.5 text-[9.5px] leading-none font-medium text-foreground shadow-xs"
              : "cursor-pointer rounded-[4px] border-0 bg-transparent px-1.5 py-0.5 text-[9.5px] leading-none text-muted-foreground hover:text-foreground"
          }
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

interface WizardLeftPaneProps {
  stageIndex: number;
  wizard: WizardWalkthroughState;
  onNameChange: (value: string) => void;
  onAddAlias: () => void;
  onToneChange: (tone: StudioTone) => void;
}

function WizardLeftPane({
  stageIndex,
  wizard,
  onNameChange,
  onAddAlias,
  onToneChange,
}: WizardLeftPaneProps) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-3 text-center">
      <StepIndicators activeIndex={stageIndex} />
      <p className="m-0 text-[13px] leading-snug font-semibold text-foreground">
        你的工作室叫什么名称？
      </p>
      <p className="mt-0.5 mb-0 text-[10px] leading-tight text-muted-foreground">
        助手将使用该名称向访客问好，可补充简称与语气。
      </p>
      <StudioNameInput
        companyName={wizard.companyName}
        onNameChange={onNameChange}
        onAddAlias={onAddAlias}
      />
      <div className="mt-1.5 flex min-h-[18px] flex-wrap items-center justify-center gap-1">
        {wizard.shortNames.map((chip) => (
          <span
            key={chip}
            className="rounded-full border border-border bg-secondary px-1.5 py-0.5 text-[9.5px] leading-none text-secondary-foreground"
          >
            {chip}
          </span>
        ))}
      </div>
      <ToneSegmentedSelector tone={wizard.tone} onToneChange={onToneChange} />
    </div>
  );
}

function DraftPreviewPane({ wizard }: { wizard: WizardWalkthroughState }) {
  const safeName = wizard.companyName.trim() || "星云工作室";
  const aliasText = wizard.shortNames.length > 0 ? `（${wizard.shortNames.join(" / ")}）` : "";
  const option =
    STUDIO_TONE_OPTIONS.find((item) => item.id === wizard.tone) ?? STUDIO_TONE_OPTIONS[0]!;

  return (
    <div className="flex h-full border-l border-border bg-secondary/35">
      <div
        aria-hidden="true"
        className="flex w-4 shrink-0 flex-col items-center justify-center gap-1.5 border-r border-border/70 py-2"
      >
        {[0, 1, 2, 3, 4, 5, 6].map((dot) => (
          <span key={dot} className="size-1 rounded-full bg-border-strong" />
        ))}
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-2 p-2.5">
        <div
          aria-hidden="true"
          className="rounded-[6px] border border-border/70 bg-card/70 p-2 opacity-60"
        >
          <div className="h-1.5 w-10 rounded-full bg-border-strong" />
          <div className="mt-1.5 h-1.5 w-16 rounded-full bg-border" />
        </div>
        <div className="rounded-[7px] border border-border bg-card p-2 text-left shadow-xs">
          <div className="flex items-center justify-between gap-1">
            <span className="inline-flex min-w-0 items-center gap-1">
              <span aria-hidden="true" className="size-2 shrink-0 rounded-[2px] bg-palette-blue" />
              <span className="truncate text-[10px] font-medium text-foreground">{safeName}</span>
            </span>
            <span className="shrink-0 rounded bg-secondary px-1 py-0.5 text-[8.5px] leading-none text-muted-foreground">
              草稿
            </span>
          </div>
          <p className="mt-1.5 mb-0 line-clamp-3 text-[9.5px] leading-[14px] text-muted-foreground">
            {option.greeting(safeName, aliasText)}
          </p>
        </div>
        <div
          aria-hidden="true"
          className="rounded-[6px] border border-border/70 bg-card/70 p-2 opacity-50"
        >
          <div className="h-1.5 w-12 rounded-full bg-border-strong" />
        </div>
      </div>
    </div>
  );
}

function useWizardWalkthrough() {
  const [control, setControl] = useState<ComputerUseControl>("agent");
  const [wizard, setWizard] = useState<WizardWalkthroughState>(INITIAL_WIZARD_STATE);

  useEffect(() => {
    if (control === "you") return;
    const timer = window.setInterval(() => {
      setWizard((prev) => advanceWizardFrame(prev));
    }, FRAME_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [control]);

  const addAlias = () => {
    setWizard((prev) =>
      prev.shortNames.includes("Studio")
        ? prev
        : { ...prev, shortNames: [...prev.shortNames, "Studio"] },
    );
  };

  return { control, setControl, wizard, setWizard, addAlias };
}

export default function ComputerUseBasicDemo() {
  const { control, setControl, wizard, setWizard, addAlias } = useWizardWalkthrough();
  const frame = SETUP_DEMO_FRAMES[wizard.frameIndex] ?? SETUP_DEMO_FRAMES[0]!;
  const activeStatus = control === "you" && frame.status === "done" ? "running" : frame.status;

  return (
    <div className="flex w-full justify-center px-4 py-6">
      <ComputerUse
        agent={STUDIO_BROWSER_AGENT}
        url={STUDIO_SETUP_URL}
        sessionStatus={activeStatus}
        control={control}
        cursor={frame.cursor}
        step={frame.step}
        progress={{ current: frame.stepNumber, total: SETUP_DEMO_FRAMES.length }}
        onTakeOver={() => setControl("you")}
        onHandBack={() => setControl("agent")}
      >
        <div className="grid h-full grid-cols-[1.28fr_0.92fr] bg-card">
          <WizardLeftPane
            stageIndex={frame.stageIndex}
            wizard={wizard}
            onNameChange={(companyName) => setWizard((prev) => ({ ...prev, companyName }))}
            onAddAlias={addAlias}
            onToneChange={(tone) => setWizard((prev) => ({ ...prev, tone }))}
          />
          <DraftPreviewPane wizard={wizard} />
        </div>
      </ComputerUse>
    </div>
  );
}
