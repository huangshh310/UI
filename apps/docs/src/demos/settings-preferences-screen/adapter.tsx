"use client";

import { SettingsPreferencesScreen, type SettingsPreferencesScreenData } from "@matt-ui/screens";
import { RAW_USER_PREFERENCES_PROFILE, type RawUserPreferencesProfile } from "./data";

const adaptPreferencesProfile = (
  raw: RawUserPreferencesProfile,
): SettingsPreferencesScreenData => ({
  title: raw.pageTitle,
  activeSettingsSection: raw.activeMenu,
  settingsSections: raw.menus.map((item) => ({
    id: item.key,
    label: item.name,
    group: item.category,
  })),
  selectedModelId: raw.defaultModel,
  models: raw.availableModels.map((item) => ({
    id: item.key,
    name: item.label,
    description: item.summary,
    isAuto: item.smartRoute,
  })),
  selectedLanguageId: raw.locale,
  languages: raw.locales.map((item) => ({ id: item.code, label: item.name })),
  themeMode: raw.colorScheme,
  tools: raw.capabilities.map((cap) => ({
    id: cap.key,
    name: cap.title,
    description: cap.detail,
    enabled: cap.active,
    iconKey: cap.key === "search" ? "search" : "code",
  })),
  customInstructions: raw.systemPrompt,
  memories: raw.notes.map((note) => ({
    id: note.id,
    content: note.text,
    category: note.tag,
    updatedAt: note.savedAt,
  })),
});

export default function SettingsPreferencesScreenAdapterDemo() {
  return (
    <SettingsPreferencesScreen
      data={RAW_USER_PREFERENCES_PROFILE}
      adapter={adaptPreferencesProfile}
      labels={{ saveInstructionsAction: "应用指令配置" }}
    />
  );
}
