"use client";

import { AiVoiceStage } from "@matt-ui/motion";
import { STUDIO_CAPTION } from "./data";

export default function AiVoiceStageSpeakingDemo() {
  return (
    <AiVoiceStage
      variant="obsidian"
      defaultState="speaking"
      assistantName="Design Studio Live"
      model="Voice · Studio"
      duration="02:18"
      caption={STUDIO_CAPTION}
      labels={{ live: "ON AIR", speakerAssistant: "Studio" }}
    />
  );
}
