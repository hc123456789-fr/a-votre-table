import { Link } from "react-router-dom";
import Mots from "@/components/site/Mots";

const COLUMNS = [
  { title: "Nos services", links: [["Particuliers", "/#particuliers"], ["Entreprises", "/entreprises"], ["Trouver un extra", "/extras"]] },
  { title: "Nous rejoindre", links: [["Chef à domicile", "/devenir-chef"], ["Traiteur", "/contact?sujet=chef"], ["Devenir extra", "/devenir-extra"]] },
  { title: "Infos", links: [["Comment ça marche", "/comment-ca-marche"], ["Questions fréquentes", "/faq"], ["À propos", "/a-propos"], ["Contact", "/contact"]] },
] as const;

const Footer = () => (
  <footer className="fond-pourpre">
    <div className="site-largeur pb-8 pt-12 lg:pt-16">
      <p className="signature mb-12 font-serif lg:mb-16"><Mots>À Votre Table</Mots></p>
      <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
        <div className="col-span-2 sm:col-span-1">
          <p className="font-serif text-2xl italic">La maison sait recevoir.</p>
          <p className="mt-3">Paris et Île-de-France</p>
        </div>
        {COLUMNS.map((c) => (
          <div key={c.title}>
            <p className="font-semibold">{c.title}</p>
            <ul className="mt-2">
              {c.links.map(([label, to]) => (
                <li key={to}><Link to={to} className="lien-nav inline-block !py-2 !font-normal">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mt-12 flex flex-wrap items-center gap-x-7 gap-y-1 border-t border-background/30 pt-4 text-[0.9375rem]">
        <span className="py-2">© {new Date().getFullYear()} À Votre Table</span>
        <Link to="/mentions-legales" className="py-2 hover:underline">Mentions légales</Link>
        <Link to="/confidentialite" className="py-2 hover:underline">Confidentialité</Link>
        <Link to="/auth/login" className="py-2 hover:underline">Administration</Link>
      </div>
    </div>
  </footer>
);

export default Footer;
