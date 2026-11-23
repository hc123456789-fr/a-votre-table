import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import HomeSearchBar from "@/components/HomeSearchBar";
import ProfileOrientation from "@/components/ProfileOrientation";
import ValueProposition from "@/components/ValueProposition";
import HowItWorks from "@/components/HowItWorks";
import FeaturedChefs from "@/components/FeaturedChefs";
import PrestationsGallery from "@/components/PrestationsGallery";
import ExperienceSection from "@/components/ExperienceSection";
import Footer from "@/components/Footer";

const Index = () => {
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" });
  }, [hash]);
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <HeroSection />
        <HomeSearchBar />
        <ValueProposition />
        <HowItWorks />
        <FeaturedChefs />
        <PrestationsGallery />
        <ProfileOrientation />
        <ExperienceSection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
