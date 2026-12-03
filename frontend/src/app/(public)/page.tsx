"use client";

import AboutSection from "@/components/sections/home/about-section";
import AspirationSection from "@/components/sections/AspirasiForm";
import AchievementsSection from "@/components/sections/home/achievements-section";
import EventsSection from "@/components/sections/home/events-section";
import GallerySection from "@/components/sections/home/gallery-section";
import HeroSection from "@/components/sections/home/hero-section";
import NewsSection from "@/components/sections/home/news-section";
import TeamSection from "@/components/sections/home/team-section";
import TokrafStoreSection from "@/components/sections/home/tokraf-store-section";

export default function Home() {
  return (
    <main className="home">
      <HeroSection />
      <AboutSection />
      <TeamSection />
      <EventsSection />
      <AchievementsSection />
      <NewsSection />
      <GallerySection />
      <TokrafStoreSection />
      <AspirationSection />
    </main>
  );
}
