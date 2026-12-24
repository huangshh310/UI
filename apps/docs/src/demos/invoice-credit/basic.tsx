"use client";

import { InvoiceCredit } from "@matt-ui/motion";
import { INVOICE_CREDIT_SAMPLE_DATA } from "./data";

export default function InvoiceCreditBasicDemo() {
  return (
    <div className="mx-auto w-full max-w-[760px]">
      <InvoiceCredit data={INVOICE_CREDIT_SAMPLE_DATA} />
    </div>
  );
}
