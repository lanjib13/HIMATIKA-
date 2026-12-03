"use client";

import type { ReactNode } from "react";

/**
 * Shell modul TOKRAF. Provider `TokrafDemoStore` disediakan oleh
 * `PublicLayout` (menyelimuti seluruh halaman publik, termasuk Navbar),
 * sehingga shell ini tidak perlu membungkus provider lagi.
 */
export default function TokrafShell({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
