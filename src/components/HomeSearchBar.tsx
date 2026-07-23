import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, Utensils, Search } from "lucide-react";

/**
 * Home search bar.
 * Only exposes fields that ChefDiscovery actually applies as filters
 * (ville → locationFilter, cuisine → cuisineFilter) so users are never
 * shown criteria that would be silently ignored.
 */
const cuisineOptions = [
  "Française",
  "Italienne",
  "Japonaise",
  "Méditerranéenne",
  "Fusion",
  "Asiatique",
  "Nordique",
  "Végétarienne",
  "Moyen-Orient",
];

const HomeSearchBar = () => {
  const navigate = useNavigate();
  const [ville, setVille] = useState("");
  const [cuisine, setCuisine] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (ville.trim()) params.set("ville", ville.trim());
    if (cuisine) params.set("cuisine", cuisine);
    const qs = params.toString();
    navigate(qs ? `/chefs?${qs}` : "/chefs");
  };

  return (
    <section aria-label="Rechercher un chef" className="relative z-20">
      <div className="container mx-auto px-6 lg:px-12 -mt-10 md:-mt-14">
        <form
          onSubmit={handleSubmit}
          className="bg-background rounded-2xl shadow-elevated border border-border/60 p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-[1.2fr_1fr_auto] gap-3 sm:gap-4 items-end"
        >
          <div className="min-w-0">
            <label
              htmlFor="home-search-ville"
              className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide"
            >
              Ville
            </label>
            <div className="relative">
              <MapPin
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                id="home-search-ville"
                type="text"
                inputMode="text"
                autoComplete="address-level2"
                placeholder="Paris, Lyon, Bordeaux…"
                value={ville}
                onChange={(e) => setVille(e.target.value)}
                className="w-full h-12 pl-9 pr-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              />
            </div>
          </div>

          <div className="min-w-0">
            <label
              htmlFor="home-search-cuisine"
              className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide"
            >
              Type de cuisine
            </label>
            <div className="relative">
              <Utensils
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
                aria-hidden="true"
              />
              <select
                id="home-search-cuisine"
                value={cuisine}
                onChange={(e) => setCuisine(e.target.value)}
                className="w-full h-12 pl-9 pr-3 rounded-xl bg-background border border-border text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-accent appearance-none"
              >
                <option value="">Toutes les cuisines</option>
                {cuisineOptions.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="btn-brand-olive inline-flex items-center justify-center gap-2 h-12 px-6 rounded-xl text-sm font-semibold shadow-soft w-full sm:w-auto"
          >
            <Search size={16} />
            Voir les chefs
          </button>
        </form>
      </div>
    </section>
  );
};

export default HomeSearchBar;
