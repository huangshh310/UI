/**
 * TypewriterButton 示例数据。
 */
export const TYPEWRITER_BASIC_LABEL = "Deploy to production";

export const TYPEWRITER_SILENT_PRESETS = {
  signal: {
    label: "Sync Component Registry",
    charDuration: 45,
  },
  terminal: {
    prefix: "$",
    label: "pnpm deploy --prod",
  },
  silent: {
    label: "Silent typing mode",
  },
  loading: {
    label: "Deploying release",
    loadingLabel: "正在部署",
  },
} as const;
