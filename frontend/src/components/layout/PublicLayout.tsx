import type { ReactNode } from "react";
import Footer from "./Footer";
import Navbar from "./Navbar";
import { ProfileProvider } from "@/components/sections/home/profile-context";
import { TokrafDemoStore } from "@/components/sections/tokraf/demo-store";

export default function PublicSiteLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <ProfileProvider>
      <TokrafDemoStore>
        <Navbar />
        {children}
        <Footer />
      </TokrafDemoStore>
    </ProfileProvider>
  );
}
