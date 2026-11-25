"use client";

import { useState } from "react";

import { Icon } from "@/components/Icon";
import { ReportDialog } from "@/components/ReportDialog";

export function SupportButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="btn btn-primary" onClick={() => setOpen(true)}>
        <Icon name="flag" />
        Report a problem
      </button>
      <ReportDialog open={open} onClose={() => setOpen(false)} kind="problem" />
    </>
  );
}
