import { useState } from "react";
import { Menu, X, LogOut, User } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import logo from "@/assets/logo-avt.png";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, profile, roles, signOut } = useAuth();
  const navigate = useNavigate();

  const getDashboardPath = () => {
    if (roles.includes("admin")) return "/admin";
    if (roles.includes("chef")) return "/dashboard/chef";
    if (roles.includes("extra")) return "/dashboard/extra";
    return "/dashboard/client";
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
    setIsOpen(false);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-md border-b border-border/50">
      <div className="container mx-auto px-6 lg:px-12">
        <div className="flex items-center justify-between h-16 lg:h-20">
          <Link to="/" className="flex items-center gap-2">
            <img src={logo} alt="À Votre Table" className="h-10 w-10" />
            <span className="font-serif text-lg font-semibold tracking-tight text-foreground">
              À Votre Table
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden lg:flex items-center gap-8">
            <a href="/#comment-ca-marche" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Comment ça marche
            </a>
            <a href="/#chefs" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Nos chefs
            </a>
            <a href="/#extras" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Extras
            </a>
            <a href="/#temoignages" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Témoignages
            </a>
          </div>

          <div className="hidden lg:flex items-center gap-4">
            {user ? (
              <>
                <Link
                  to={getDashboardPath()}
                  className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  <User size={16} />
                  {profile?.full_name || "Mon espace"}
                </Link>
                <button
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  <LogOut size={16} />
                </button>
              </>
            ) : (
              <>
                <Link to="/auth/login" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                  Connexion
                </Link>
                <Link
                  to="/auth/signup"
                  className="inline-flex items-center justify-center px-6 py-2.5 text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                >
                  Créer un compte
                </Link>
              </>
            )}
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
              <a href="/#comment-ca-marche" onClick={() => setIsOpen(false)} className="text-sm font-medium text-muted-foreground">Comment ça marche</a>
              <a href="/#chefs" onClick={() => setIsOpen(false)} className="text-sm font-medium text-muted-foreground">Nos chefs</a>
              <a href="/#extras" onClick={() => setIsOpen(false)} className="text-sm font-medium text-muted-foreground">Extras</a>
              <a href="/#temoignages" onClick={() => setIsOpen(false)} className="text-sm font-medium text-muted-foreground">Témoignages</a>
              {user ? (
                <>
                  <Link to={getDashboardPath()} onClick={() => setIsOpen(false)} className="text-sm font-medium text-foreground">Mon espace</Link>
                  <button onClick={handleSignOut} className="text-sm font-medium text-muted-foreground text-left">Déconnexion</button>
                </>
              ) : (
                <>
                  <Link to="/auth/login" onClick={() => setIsOpen(false)} className="text-sm font-medium text-muted-foreground">Connexion</Link>
                  <Link to="/auth/signup" onClick={() => setIsOpen(false)} className="inline-flex items-center justify-center px-6 py-2.5 text-sm font-medium bg-primary text-primary-foreground mt-2">
                    Créer un compte
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
