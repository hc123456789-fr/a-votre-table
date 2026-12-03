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
import Seo from "@/components/Seo";
import { SITE_NAME, SITE_URL, absoluteUrl, OG_IMAGE_PATH } from "@/lib/site";

const ORGANIZATION_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  image: absoluteUrl(OG_IMAGE_PATH),
  email: "avotretable.chefadomicile@gmail.com",
  description: "Plateforme de réservation de chefs privés à domicile à Paris et en Île-de-France.",
  areaServed: [
    { "@type": "City", name: "Paris" },
    { "@type": "AdministrativeArea", name: "Île-de-France" },
  ],
};

const Index = () => {
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" });
  }, [hash]);
  return (
    <div className="min-h-screen bg-background">
      <Seo
        title="À Votre Table — Chef privé à domicile à Paris et en Île-de-France"
        description="Réservez un chef privé à domicile à Paris et en Île-de-France. Menus choisis à l’avance, paiement sécurisé : rien n’est débité tant que le chef n’a pas accepté."
        path="/" jsonLd={ORGANIZATION_JSON_LD}
      />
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
