import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import ValueProposition from "@/components/ValueProposition";
import HowItWorks from "@/components/HowItWorks";
import FeaturedChefs from "@/components/FeaturedChefs";
import PrestationsGallery from "@/components/PrestationsGallery";
import ExperienceSection from "@/components/ExperienceSection";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <HeroSection />
        <ValueProposition />
        <HowItWorks />
        <FeaturedChefs />
        <PrestationsGallery />
        <ExperienceSection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
