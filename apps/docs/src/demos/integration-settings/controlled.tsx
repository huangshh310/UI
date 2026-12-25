"use client";

import { IntegrationSettings, maskApiKey, type IntegrationSettingsValues } from "@matt-ui/motion";
import { useState } from "react";
import { CONTROLLED_INITIAL_VALUES, STORE_INTEGRATION_META } from "./data";

function StoreBagLogo() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M8.5 8V6.8a3.5 3.5 0 0 1 7 0V8"
        stroke="#106837"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M5.2 8.2h13.6l1.1 11.1a2 2 0 0 1-2 2.2H6.1a2 2 0 0 1-2-2.2l1.1-11.1Z"
        fill="#5fc88a"
        fillOpacity="0.24"
        stroke="#106837"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M9.4 13.8 11.2 15.6 14.8 11.8"
        stroke="#106837"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function IntegrationSettingsControlledDemo() {
  const [saved, setSaved] = useState<IntegrationSettingsValues>(CONTROLLED_INITIAL_VALUES);
  const [saveCount, setSaveCount] = useState(0);
  const [keySeq, setKeySeq] = useState(1);

  const handleGenerateKey = async () => {
    await new Promise((resolve) => setTimeout(resolve, 420));
    const seqHex = String(keySeq).padStart(4, "0");
    setKeySeq((prev) => prev + 1);
    return `nova_key_7b4e91c2a60d83f5194c2e8a0f6b${seqHex}`;
  };

  const handleSave = async (next: IntegrationSettingsValues) => {
    await new Promise((resolve) => setTimeout(resolve, 550));
    setSaved(next);
    setSaveCount((prev) => prev + 1);
  };

  return (
    <div className="mx-auto grid w-full max-w-[560px] gap-2.5">
      <IntegrationSettings
        name={STORE_INTEGRATION_META.name}
        logo={<StoreBagLogo />}
        count={STORE_INTEGRATION_META.count}
        meta={STORE_INTEGRATION_META.meta}
        values={saved}
        siteHint={STORE_INTEGRATION_META.siteHint}
        onGenerateKey={handleGenerateKey}
        onToggle={(enabled) => setSaved((prev) => ({ ...prev, enabled }))}
        onSave={handleSave}
      />
      <output className="min-h-4 text-xs text-muted-foreground">
        同步状态：{saved.enabled ? "已开启" : "已暂停"} · 域名：{saved.siteUrl} · 时区：
        {saved.timeZone} · 密钥：{maskApiKey(saved.apiKey)} · 已保存 {saveCount} 次
      </output>
    </div>
  );
}
