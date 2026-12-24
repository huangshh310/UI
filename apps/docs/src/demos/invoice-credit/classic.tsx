"use client";

import { InvoiceCredit } from "@matt-ui/motion";
import { INVOICE_CREDIT_SAMPLE_DATA } from "./data";

export default function InvoiceCreditClassicDemo() {
  return (
    <div className="mx-auto w-full max-w-[760px]">
      <InvoiceCredit variant="classic" defaultTab="credit" data={INVOICE_CREDIT_SAMPLE_DATA} />
    </div>
  );
}
