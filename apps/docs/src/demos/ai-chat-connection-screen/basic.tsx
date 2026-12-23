"use client";

import { AiChatConnectionScreen } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA, CONNECTION_SCREEN_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function AiChatConnectionScreenBasicDemo() {
  return (
    <AiChatConnectionScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={CONNECTION_SCREEN_SAMPLE_DATA}
      onSelectCheck={noop}
      onApplyRepair={noop}
      onRetestCheck={noop}
      onRetestAll={noop}
      onSaveConnection={noop}
      onSendMessage={noop}
    />
  );
}
