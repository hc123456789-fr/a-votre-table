import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import SiteLayout from "@/components/site/SiteLayout";
import Cta from "@/components/site/Cta";
import Seo from "@/components/Seo";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <SiteLayout>
      <Seo title="Page introuvable — À Votre Table" noindex />
      <div className="fond-pourpre lueur-vivante flex min-h-[80svh] items-center">
        <div className="site-largeur relative flex flex-col items-start gap-6 py-36">
          <h1 className="site-h1 entree">Cette page n’existe pas</h1>
          <p className="site-texte entree entree-2">L’adresse a peut-être changé. Repartez de l’accueil pour trouver ce que vous cherchez.</p>
          <Cta to="/" tone="creme" className="entree entree-3">Revenir à l’accueil</Cta>
        </div>
      </div>
    </SiteLayout>
  );
};

export default NotFound;
