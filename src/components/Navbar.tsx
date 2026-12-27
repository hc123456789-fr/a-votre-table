import { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { LogOut, Menu, X } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import NotificationBell from "@/components/NotificationBell";
import Cta from "@/components/site/Cta";

const LINKS = [
  { label: "Particuliers", to: "/#particuliers" },
  { label: "Entreprises", to: "/entreprises" },
  { label: "Trouver un extra", to: "/extras" },
  { label: "Devenir extra", to: "/devenir-extra" },
  { label: "Comment ça marche", to: "/comment-ca-marche" },
];

/** `overlay`: transparent over the dark top of public pages, solid once the page scrolls. */
const Navbar = ({ overlay = false }: { overlay?: boolean }) => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const { user, roles, signOut } = useAuth();
  const close = () => setOpen(false);
  const dashboard = roles.includes("admin")
    ? "/admin"
    : roles.includes("chef") ? "/dashboard/chef" : roles.includes("extra") ? "/dashboard/extra" : "/dashboard/client";

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      // Public pages: the bar steps aside on the way down and returns on the way up.
      if (Math.abs(y - last) > 6) { setHidden(overlay && y > last && y > 480); last = y; }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [overlay]);

  // While the full-screen menu is open: no page scroll, Escape closes it, and so does reaching the wide layout.
  useEffect(() => {
    if (!open) return;
    const wide = window.matchMedia("(min-width: 1280px)");
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onWide = () => wide.matches && setOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  const light = open || (overlay && !scrolled);

  return (
    <div ref={root} onBlur={(e) => { if (open && e.relatedTarget && !root.current?.contains(e.relatedTarget)) close(); }}>
      <header className={`fixed inset-x-0 top-0 z-50 border-b transition-[transform,color,background-color,border-color] duration-300 focus-within:translate-y-0 ${hidden && !open ? "-translate-y-full" : ""} ${light ? "border-transparent text-background" : "border-border/60 bg-background/95 text-foreground backdrop-blur-md"}`}>
        <div className="site-largeur flex min-h-[72px] items-center justify-between gap-6">
          <Link to="/" onClick={close} className={`font-serif text-[1.625rem] font-medium leading-none ${light ? "" : "text-accent"}`}>
            À Votre Table
          </Link>

          <nav aria-label="Navigation principale" className="hidden items-center gap-6 xl:flex">
            {LINKS.map((l) =>
              l.to.includes("#") ? (
                <Link key={l.to} to={l.to} className="lien-nav">{l.label}</Link>
              ) : (
                <NavLink key={l.to} to={l.to} className="lien-nav">{l.label}</NavLink>
              ),
            )}
            {user && (
              <span className="flex items-center gap-1">
                <NotificationBell />
                <Link to={dashboard} className="lien-nav mx-2">Mon espace</Link>
                <button type="button" onClick={() => signOut()} aria-label="Se déconnecter" className="inline-flex h-11 w-11 items-center justify-center">
                  <LogOut size={18} aria-hidden="true" />
                </button>
              </span>
            )}
            <Cta to="/#besoin" small tone={light ? "creme" : "pourpre"}>Décrire mon besoin</Cta>
          </nav>

          <div className="flex items-center gap-4 xl:hidden">
            {!open && <Cta to="/#besoin" small tone={light ? "creme" : "pourpre"} className="!hidden md:!inline-flex">Décrire mon besoin</Cta>}
            <button type="button" onClick={() => setOpen(!open)} aria-label={open ? "Fermer le menu" : "Ouvrir le menu"} aria-expanded={open} aria-controls="menu-mobile" className="-mr-3 inline-flex h-12 w-12 items-center justify-center">
              {open ? <X size={28} aria-hidden="true" /> : <Menu size={28} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      {open && (
        <nav id="menu-mobile" aria-label="Menu mobile" className="menu-plein fond-pourpre xl:hidden">
          <div className="site-largeur flex min-h-full flex-col pb-10 pt-28">
            {LINKS.map((l) => (
              <Link key={l.to} to={l.to} onClick={close} className="menu-lien">{l.label}</Link>
            ))}
            {user && (
              <>
                <Link to={dashboard} onClick={close} className="menu-lien">Mon espace</Link>
                <button type="button" onClick={() => { close(); signOut(); }} className="menu-lien text-left">Se déconnecter</button>
              </>
            )}
            <Cta to="/#besoin" onClick={close} tone="creme" className="mt-10 self-start">Décrire mon besoin</Cta>
          </div>
        </nav>
      )}
    </div>
  );
};

export default Navbar;
