"use client";

import { MemoryPanel } from "@matt-ui/ui";
import { BASIC_MEMORIES } from "./data";

const MemoryPanelBasic = () => <MemoryPanel defaultData={BASIC_MEMORIES} maxHeight={300} />;

export default MemoryPanelBasic;
