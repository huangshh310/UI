"use client";

import { FolderDetailScreen } from "@matt-ui/screens";
import { FOLDER_DETAIL_SAMPLE_DATA, FOLDER_DETAIL_SHELL_DATA } from "./data";

const noop = () => undefined;

export default function FolderDetailScreenBasicDemo() {
  return (
    <FolderDetailScreen
      shell="inset"
      shellData={FOLDER_DETAIL_SHELL_DATA}
      data={FOLDER_DETAIL_SAMPLE_DATA}
      onNavigateBreadcrumb={noop}
      onUploadFile={noop}
      onCreateFile={noop}
      onOpenFile={noop}
      onFileAction={noop}
    />
  );
}
