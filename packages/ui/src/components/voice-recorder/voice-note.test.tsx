/**
 * VoiceNote 单元测试与交互行为验证。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { VoiceNote, type VoiceNoteHandle, type VoiceNoteWord } from "./index.js";

afterEach(cleanup);

const SAMPLE_WORDS: readonly VoiceNoteWord[] = [
  { word: "退款", at: 0.2 },
  { word: "已于", at: 1.0 },
  { word: "今早", at: 2.0 },
  { word: "原路", at: 4.5 },
  { word: "退回", at: 6.2 },
  { word: "尾号", at: 9.0 },
  { word: "4021", at: 11.5 },
  { word: "银行卡。", at: 14.0 },
];

describe("VoiceNote", () => {
  it("渲染播放控制、38 列点阵波形滑块、时间戳与逐字稿，并支持倍速循环与折叠展开", () => {
    const ratesSeen: number[] = [];
    const transcriptStates: boolean[] = [];

    render(
      <VoiceNote
        words={SAMPLE_WORDS}
        duration={17}
        onRateChange={(r) => ratesSeen.push(r)}
        onTranscriptOpenChange={(open) => transcriptStates.push(open)}
      />,
    );

    expect(screen.getByRole("button", { name: "播放" })).toBeTruthy();
    const slider = screen.getByRole("slider", { name: "播放进度" });
    expect(slider.getAttribute("aria-valuemax")).toBe("17");
    expect(slider.getAttribute("aria-valuenow")).toBe("0");
    expect(screen.getByText("/ 0:17")).toBeTruthy();
    expect(screen.getByText("退款")).toBeTruthy();

    const speedBtn = screen.getByRole("button", { name: "倍速 1×" });
    fireEvent.click(speedBtn);
    expect(screen.getByRole("button", { name: "倍速 1.5×" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "倍速 1.5×" }));
    expect(screen.getByRole("button", { name: "倍速 2×" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "倍速 2×" }));
    expect(screen.getByRole("button", { name: "倍速 1×" })).toBeTruthy();
    expect(ratesSeen).toEqual([1.5, 2, 1]);

    const toggleBtn = screen.getByRole("button", { name: "逐字稿" });
    expect(toggleBtn.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(toggleBtn);
    expect(toggleBtn.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(toggleBtn);
    expect(toggleBtn.getAttribute("aria-expanded")).toBe("true");
    expect(transcriptStates).toEqual([false, true]);
  });

  it("支持波形键盘跳转（±2s / Home / End）并同步点亮已读词元与已播放点阵", () => {
    const times: number[] = [];
    const { container } = render(
      <VoiceNote words={SAMPLE_WORDS} duration={17} onTimeChange={(t) => times.push(t)} />,
    );

    const slider = screen.getByRole("slider", { name: "播放进度" });
    fireEvent.keyDown(slider, { key: "ArrowRight" });
    expect(slider.getAttribute("aria-valuenow")).toBe("2");
    expect(times.at(-1)).toBe(2);

    const spokenAfter2s = container.querySelectorAll('[data-spoken="true"]');
    expect(spokenAfter2s.length).toBe(3);

    fireEvent.keyDown(slider, { key: "ArrowRight" });
    fireEvent.keyDown(slider, { key: "ArrowRight" });
    expect(slider.getAttribute("aria-valuenow")).toBe("6");

    fireEvent.keyDown(slider, { key: "ArrowLeft" });
    expect(slider.getAttribute("aria-valuenow")).toBe("4");

    fireEvent.keyDown(slider, { key: "End" });
    expect(slider.getAttribute("aria-valuenow")).toBe("17");
    expect(container.querySelectorAll('[data-spoken="true"]').length).toBe(SAMPLE_WORDS.length);

    fireEvent.keyDown(slider, { key: "Home" });
    expect(slider.getAttribute("aria-valuenow")).toBe("0");
  });

  it("支持命令式 handleRef（play / pause / seek / speed / transcript）与 data 对象传入", () => {
    const handleRef = createRef<VoiceNoteHandle>();
    const playLog: boolean[] = [];

    render(
      <VoiceNote
        handleRef={handleRef}
        data={{ words: SAMPLE_WORDS, duration: 17 }}
        defaultTranscript={false}
        onPlayingChange={(playing) => playLog.push(playing)}
      />,
    );

    const toggleBtn = screen.getByRole("button", { name: "逐字稿" });
    expect(toggleBtn.getAttribute("aria-expanded")).toBe("false");

    act(() => {
      handleRef.current?.play();
      handleRef.current?.seek(10);
      handleRef.current?.speed(1.5);
      handleRef.current?.transcript(true);
    });

    expect(screen.getByRole("button", { name: "暂停" })).toBeTruthy();
    expect(screen.getByRole("slider", { name: "播放进度" }).getAttribute("aria-valuenow")).toBe(
      "10",
    );
    expect(screen.getByRole("button", { name: "倍速 1.5×" })).toBeTruthy();
    expect(toggleBtn.getAttribute("aria-expanded")).toBe("true");
    expect(playLog.at(-1)).toBe(true);

    act(() => {
      handleRef.current?.pause();
    });
    expect(screen.getByRole("button", { name: "播放" })).toBeTruthy();
  });
});
