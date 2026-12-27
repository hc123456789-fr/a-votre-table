import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { LogOut, Menu, X } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import NotificationBell from "@/components/NotificationBell";

const LINKS = [
  { label: "Particuliers", to: "/#particuliers" },
  { label: "Entreprises", to: "/entreprises" },
  { label: "Trouver un extra", to: "/extras" },
  { label: "Devenir extra", to: "/devenir-extra" },
  { label: "Comment ça marche", to: "/comment-ca-marche" },
];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const { user, roles, signOut } = useAuth();
  const close = () => setOpen(false);
  const dashboard = roles.includes("admin")
    ? "/admin"
    : roles.includes("chef") ? "/dashboard/chef" : roles.includes("extra") ? "/dashboard/extra" : "/dashboard/client";

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border/60 bg-background/95 backdrop-blur">
      <div className="site-largeur flex min-h-[72px] items-center justify-between gap-6">
        <Link to="/" onClick={close} className="font-serif text-[1.625rem] font-medium leading-none text-accent">
          À Votre Table
        </Link>

        <nav aria-label="Navigation principale" className="hidden items-center gap-6 xl:flex">
          {LINKS.map((l) =>
            l.to.includes("#") ? (
              <Link key={l.to} to={l.to} className="py-3 font-medium hover:underline hover:underline-offset-8">{l.label}</Link>
            ) : (
              <NavLink key={l.to} to={l.to} className={({ isActive }) => `py-3 font-medium hover:underline hover:underline-offset-8 ${isActive ? "underline underline-offset-8" : ""}`}>
                {l.label}
              </NavLink>
            ),
          )}
          {user && (
            <span className="flex items-center gap-1">
              <NotificationBell />
              <Link to={dashboard} className="px-2 py-3 font-medium hover:underline">Mon espace</Link>
              <button type="button" onClick={() => signOut()} aria-label="Se déconnecter" className="inline-flex h-11 w-11 items-center justify-center">
                <LogOut size={18} aria-hidden="true" />
              </button>
            </span>
          )}
          <Link to="/#besoin" className="btn-site btn-pourpre">Décrire mon besoin</Link>
        </nav>

        <button type="button" onClick={() => setOpen(!open)} aria-label={open ? "Fermer le menu" : "Ouvrir le menu"} aria-expanded={open} className="-mr-3 inline-flex h-12 w-12 items-center justify-center xl:hidden">
          {open ? <X size={26} aria-hidden="true" /> : <Menu size={26} aria-hidden="true" />}
        </button>
      </div>

      {open && (
        <nav aria-label="Menu mobile" className="site-largeur flex flex-col pb-6 text-xl xl:hidden">
          {LINKS.map((l) => (
            <Link key={l.to} to={l.to} onClick={close} className="border-b border-border py-4">{l.label}</Link>
          ))}
          {user && (
            <>
              <Link to={dashboard} onClick={close} className="border-b border-border py-4">Mon espace</Link>
              <button type="button" onClick={() => { close(); signOut(); }} className="border-b border-border py-4 text-left">Se déconnecter</button>
            </>
          )}
          <Link to="/#besoin" onClick={close} className="btn-site btn-pourpre mt-6">Décrire mon besoin</Link>
        </nav>
      )}
    </header>
  );
};

export default Navbar;
