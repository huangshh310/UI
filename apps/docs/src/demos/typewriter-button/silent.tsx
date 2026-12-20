import { TypewriterButton } from "@matt-ui/ui";
import { TYPEWRITER_SILENT_PRESETS } from "./data";

export default function TypewriterButtonSilentDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <TypewriterButton
        variant="signal"
        label={TYPEWRITER_SILENT_PRESETS.signal.label}
        charDuration={TYPEWRITER_SILENT_PRESETS.signal.charDuration}
      />
      <TypewriterButton
        variant="terminal"
        radius="default"
        prefix={TYPEWRITER_SILENT_PRESETS.terminal.prefix}
        cursorStyle="block"
        label={TYPEWRITER_SILENT_PRESETS.terminal.label}
        sound={false}
      />
      <TypewriterButton
        variant="outline"
        size="sm"
        label={TYPEWRITER_SILENT_PRESETS.silent.label}
        sound={false}
      />
      <TypewriterButton
        variant="primary"
        size="sm"
        label={TYPEWRITER_SILENT_PRESETS.loading.label}
        loading
        labels={{ loading: TYPEWRITER_SILENT_PRESETS.loading.loadingLabel }}
        sound={false}
      />
    </div>
  );
}
