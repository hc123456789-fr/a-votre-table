import { Link } from "react-router-dom";
import logo from "@/assets/logo-avt.png";

const Footer = () => {
  return (
    <footer className="bg-primary text-primary-foreground py-14 lg:py-18">
      <div className="container mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <div className="flex items-center gap-2.5 mb-3 group">
              <img src={logo} alt="À Votre Table" className="h-10 w-10 transition-transform duration-300 group-hover:scale-105" />
              <span className="font-serif text-lg font-bold">À Votre Table</span>
            </div>
            <p className="text-sm text-primary-foreground/75 italic font-serif leading-relaxed">
              La maison sait recevoir.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider mb-4 text-primary-foreground/80">Particuliers</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/chefs" className="text-sm text-primary-foreground/75 hover:text-primary-foreground transition-all duration-200 hover:translate-x-1 inline-block">
                  Trouver un chef
                </Link>
              </li>
              <li>
                <Link to="/comment-ca-marche" className="text-sm text-primary-foreground/75 hover:text-primary-foreground transition-all duration-200 hover:translate-x-1 inline-block">
                  Comment ça marche
                </Link>
              </li>
              <li>
                <Link to="/faq" className="text-sm text-primary-foreground/75 hover:text-primary-foreground transition-all duration-200 hover:translate-x-1 inline-block">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider mb-4 text-primary-foreground/80">Professionnels</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/auth/signup?role=chef" className="text-sm text-primary-foreground/75 hover:text-primary-foreground transition-all duration-200 hover:translate-x-1 inline-block">
                  Devenir chef partenaire
                </Link>
              </li>
              <li>
                <Link to="/extras-jobs" className="text-sm text-primary-foreground/75 hover:text-primary-foreground transition-all duration-200 hover:translate-x-1 inline-block">
                  Trouver des extras
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider mb-4 text-primary-foreground/80">Infos</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/a-propos" className="text-sm text-primary-foreground/75 hover:text-primary-foreground transition-all duration-200 hover:translate-x-1 inline-block">
                  À propos
                </Link>
              </li>
              <li>
                <Link to="/mentions-legales" className="text-sm text-primary-foreground/75 hover:text-primary-foreground transition-all duration-200 hover:translate-x-1 inline-block">
                  Mentions légales
                </Link>
              </li>
              <li>
                <Link to="/confidentialite" className="text-sm text-primary-foreground/75 hover:text-primary-foreground transition-all duration-200 hover:translate-x-1 inline-block">
                  Confidentialité
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-sm text-primary-foreground/75 hover:text-primary-foreground transition-all duration-200 hover:translate-x-1 inline-block">
                  Contact
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-primary-foreground/10 text-center">
          <p className="text-xs text-primary-foreground/60">
            © {new Date().getFullYear()} À Votre Table. Tous droits réservés.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
