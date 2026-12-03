"use client";

import type { ReactNode } from "react";
import { TokrafDemoStore } from "./demo-store";

export default function TokrafAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <TokrafDemoStore>
      {children}
    </TokrafDemoStore>
  );
}
