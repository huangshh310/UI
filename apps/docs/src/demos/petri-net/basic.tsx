"use client";

import { PetriNet } from "@matt-ui/ui";
import { RELEASE_PIPELINE_DATA } from "./data";

export default function PetriNetBasic() {
  return <PetriNet className="max-w-[756px]" data={RELEASE_PIPELINE_DATA} onFire={() => {}} />;
}
