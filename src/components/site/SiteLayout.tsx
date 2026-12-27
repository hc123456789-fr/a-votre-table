import { useEffect, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Mots from "@/components/site/Mots";
import { useDefilement, useMouvement } from "@/components/site/mouvement";

/** Public page shell: header laid over the first (dark) band, footer, and scroll to the #section of the URL. */
const SiteLayout = ({ children }: { children: ReactNode }) => {
  const { pathname, hash, key } = useLocation();
  useDefilement(useMouvement(), pathname);
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash, key]);
  return (
    <div className="min-h-screen bg-background text-lg leading-relaxed text-foreground">
      <Navbar overlay />
      <main>{children}</main>
      <Footer />
    </div>
  );
};

/** Dark title band that opens every page without a photo. */
export const TitleBand = ({ title, intro }: { title: string; intro?: string }) => (
  <div className="fond-pourpre lueur-vivante">
    <div className="site-largeur relative pb-16 pt-36 lg:pb-24 lg:pt-48">
      <h1 className="site-h1 titre-ouverture"><Mots>{title}</Mots></h1>
      {intro && <p className="site-texte entree entree-2 mt-6">{intro}</p>}
    </div>
  </div>
);

/** Simple text page: gradient title band, then readable content. */
export const TextPage = ({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) => (
  <SiteLayout>
    <TitleBand title={title} intro={intro} />
    <div className="site-largeur py-14 lg:py-20">{children}</div>
  </SiteLayout>
);

export default SiteLayout;
