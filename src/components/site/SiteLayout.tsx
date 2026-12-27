import { useEffect, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

/** Public page shell: fixed header, footer, and scroll to the #section of the URL. */
const SiteLayout = ({ children }: { children: ReactNode }) => {
  const { pathname, hash, key } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash, key]);
  return (
    <div className="min-h-screen bg-background text-lg leading-relaxed text-foreground">
      <Navbar />
      <main className="pt-[72px]">{children}</main>
      <Footer />
    </div>
  );
};

/** Simple text page: gradient title band, then readable content. */
export const TextPage = ({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) => (
  <SiteLayout>
    <div className="fond-pourpre">
      <div className="site-largeur py-16 lg:py-20">
        <h1 className="site-h1">{title}</h1>
        {intro && <p className="site-texte mt-5">{intro}</p>}
      </div>
    </div>
    <div className="site-largeur py-14 lg:py-20">{children}</div>
  </SiteLayout>
);

export default SiteLayout;
