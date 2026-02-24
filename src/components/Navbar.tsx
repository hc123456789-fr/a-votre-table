import { useState } from "react";
import { Menu, X } from "lucide-react";
import logo from "@/assets/logo-avt.png";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-md border-b border-border/50">
      <div className="container mx-auto px-6 lg:px-12">
        <div className="flex items-center justify-between h-16 lg:h-20">
          <a href="#" className="flex items-center gap-2">
            <img src={logo} alt="À Votre Table" className="h-10 w-10" />
            <span className="font-serif text-lg font-semibold tracking-tight text-foreground">
              À Votre Table
            </span>
          </a>

          {/* Desktop nav */}
          <div className="hidden lg:flex items-center gap-8">
            <a href="#comment-ca-marche" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Comment ça marche
            </a>
            <a href="#chefs" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Nos chefs
            </a>
            <a href="#extras" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Extras
            </a>
            <a href="#temoignages" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Témoignages
            </a>
          </div>

          <div className="hidden lg:flex items-center gap-4">
            <a href="#extras" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Besoin d'extras ?
            </a>
            <a
              href="#reserver"
              className="inline-flex items-center justify-center px-6 py-2.5 text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Trouver un chef
            </a>
          </div>

          {/* Mobile toggle */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="lg:hidden p-2 text-foreground"
            aria-label="Menu"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile menu */}
        {isOpen && (
          <div className="lg:hidden pb-6 border-t border-border animate-fade-in">
            <div className="flex flex-col gap-4 pt-4">
              <a href="#comment-ca-marche" onClick={() => setIsOpen(false)} className="text-sm font-medium text-muted-foreground">Comment ça marche</a>
              <a href="#chefs" onClick={() => setIsOpen(false)} className="text-sm font-medium text-muted-foreground">Nos chefs</a>
              <a href="#extras" onClick={() => setIsOpen(false)} className="text-sm font-medium text-muted-foreground">Extras</a>
              <a href="#temoignages" onClick={() => setIsOpen(false)} className="text-sm font-medium text-muted-foreground">Témoignages</a>
              <a href="#reserver" onClick={() => setIsOpen(false)} className="inline-flex items-center justify-center px-6 py-2.5 text-sm font-medium bg-primary text-primary-foreground mt-2">
                Trouver un chef
              </a>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
