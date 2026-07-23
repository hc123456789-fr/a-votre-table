import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
const sb = supabase as any;
import { Star, MapPin, ArrowRight, Search, SlidersHorizontal, X, ChefHat } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useScrollFadeIn } from "@/hooks/useScrollFadeIn";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const cuisineTypes = [
  "Française", "Italienne", "Japonaise", "Méditerranéenne", "Fusion",
  "Asiatique", "Nordique", "Végétarienne", "Moyen-Orient"
];

const locations = [
  "Paris", "Lyon", "Marseille", "Bordeaux", "Toulouse", "Nice", "Nantes", "Strasbourg", "Lille"
];

interface ChefData {
  user_id: string;
  specialty: string | null;
  tagline: string | null;
  location: string | null;
  price_from: number | null;
  cuisine_types: string[] | null;
  years_experience: number | null;
  verified_at: string | null;
  profile?: {
    full_name: string | null;
    avatar_url: string | null;
  };
  avg_rating?: number;
  review_count?: number;
}

const ChefDiscovery = () => {
  const [searchParams] = useSearchParams();
  const [chefs, setChefs] = useState<ChefData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [locationFilter, setLocationFilter] = useState<string>(
    () => searchParams.get("ville") ?? ""
  );
  const [cuisineFilter, setCuisineFilter] = useState<string>(
    () => searchParams.get("cuisine") ?? ""
  );
  const [showFilters, setShowFilters] = useState<boolean>(
    () => Boolean(searchParams.get("ville") || searchParams.get("cuisine"))
  );
  const heroFade = useScrollFadeIn(0.05);
  const gridFade = useScrollFadeIn();

  // Other params (date, guests, type) are intentionally ignored here
  // until matching filters exist on this page (LOT 2/3).

  useEffect(() => {
    fetchChefs();
  }, [locationFilter, cuisineFilter]);

  const fetchChefs = async () => {
    setLoading(true);
    let query = supabase
      .from("chef_profiles")
      .select("id, user_id, location, tagline, travel_radius_km, years_experience, training, cuisine_types, verified_at, created_at, updated_at, price_from, specialty");

    if (locationFilter) {
      query = query.ilike("location", `%${locationFilter}%`);
    }
    if (cuisineFilter) {
      query = query.contains("cuisine_types", [cuisineFilter]);
    }

    const { data: chefProfiles } = await query;

    if (chefProfiles) {
      const enriched = await Promise.all(
        chefProfiles.map(async (chef) => {
          const { data: profile } = await supabase
            .from("profiles")
            .select("full_name, avatar_url")
            .eq("user_id", chef.user_id)
            .single();

          const { data: reviews } = await sb
            .from("reviews")
            .select("rating")
            .eq("reviewee_id", chef.user_id);

          const avg = reviews?.length
            ? reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / reviews.length
            : 0;

          return {
            ...chef,
            profile: profile || undefined,
            avg_rating: avg,
            review_count: reviews?.length || 0,
          };
        })
      );
      setChefs(enriched);
    }
    setLoading(false);
  };

  const filteredChefs = chefs.filter(chef => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      chef.profile?.full_name?.toLowerCase().includes(q) ||
      chef.specialty?.toLowerCase().includes(q) ||
      chef.tagline?.toLowerCase().includes(q) ||
      chef.location?.toLowerCase().includes(q)
    );
  });

  const hasActiveFilters = locationFilter || cuisineFilter;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-20">
        {/* Warm hero header */}
        <div className="bg-warm-cream border-b border-border">
          <div
            ref={heroFade.ref}
            style={heroFade.style}
            className="container mx-auto px-6 lg:px-12 py-16 lg:py-24"
          >
            <div className="text-center max-w-2xl mx-auto">
              <div className="inline-flex items-center justify-center w-14 h-14 bg-accent/10 rounded-2xl mb-6">
                <ChefHat size={28} className="text-accent" />
              </div>
              <h1 className="text-4xl lg:text-5xl font-serif font-bold text-foreground tracking-tight leading-tight">
                Trouvez le chef
                <br />
                <span className="italic font-medium text-accent">qui vous ressemble</span>
              </h1>
              <p className="mt-4 text-muted-foreground text-base lg:text-lg max-w-md mx-auto leading-relaxed">
                Passionnés, créatifs et attentionnés — nos chefs transforment chaque repas en moment unique.
              </p>
            </div>

            {/* Search bar */}
            <div className="mt-10 max-w-xl mx-auto">
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Un chef, une spécialité, une ville…"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-12 h-12 bg-background border-border rounded-xl text-foreground shadow-soft focus-visible:ring-accent"
                  />
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  className={`h-12 w-12 rounded-xl border-border transition-colors ${showFilters ? "bg-accent text-accent-foreground border-accent" : "bg-background"}`}
                  onClick={() => setShowFilters(!showFilters)}
                >
                  <SlidersHorizontal size={18} />
                </Button>
              </div>

              {/* Filter pills */}
              {showFilters && (
                <div className="mt-4 flex flex-col sm:flex-row gap-3 animate-fade-in">
                  <Select value={locationFilter} onValueChange={setLocationFilter}>
                    <SelectTrigger className="bg-background border-border rounded-xl h-11">
                      <SelectValue placeholder="🏙️ Ville" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Toutes les villes</SelectItem>
                      {locations.map(l => (
                        <SelectItem key={l} value={l}>{l}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={cuisineFilter} onValueChange={setCuisineFilter}>
                    <SelectTrigger className="bg-background border-border rounded-xl h-11">
                      <SelectValue placeholder="🍽️ Cuisine" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Toutes les cuisines</SelectItem>
                      {cuisineTypes.map(c => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {hasActiveFilters && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => { setLocationFilter(""); setCuisineFilter(""); }}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <X size={14} className="mr-1" /> Effacer
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Chef grid */}
        <div className="container mx-auto px-6 lg:px-12 py-16 lg:py-20">
          <div ref={gridFade.ref} style={gridFade.style}>
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                {[1, 2, 3, 4, 5, 6].map(i => (
                  <div key={i} className="bg-card rounded-2xl overflow-hidden animate-pulse shadow-soft">
                    <div className="aspect-[3/4] bg-muted" />
                    <div className="p-6 space-y-3">
                      <div className="h-5 bg-muted rounded-lg w-2/3" />
                      <div className="h-4 bg-muted rounded-lg w-1/2" />
                      <div className="h-4 bg-muted rounded-lg w-1/3" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredChefs.length === 0 ? (
              <div className="text-center py-24">
                <div className="w-16 h-16 bg-accent/10 rounded-2xl flex items-center justify-center mx-auto mb-5">
                  <ChefHat size={32} className="text-accent" />
                </div>
                <p className="text-xl font-serif font-bold text-foreground">Aucun chef trouvé</p>
                <p className="text-sm text-muted-foreground mt-2 max-w-sm mx-auto">
                  Essayez de modifier vos filtres ou votre recherche pour découvrir nos talents.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                {filteredChefs.map((chef) => (
                  <Link
                    key={chef.user_id}
                    to={`/chefs/${chef.user_id}`}
                    className="group bg-card rounded-2xl overflow-hidden shadow-soft hover:shadow-card transition-all duration-300 hover:-translate-y-1 border border-border/50"
                  >
                    <div className="relative overflow-hidden aspect-[3/4] bg-muted">
                      {chef.profile?.avatar_url ? (
                        <img
                          src={chef.profile.avatar_url}
                          alt={chef.profile.full_name || "Chef"}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-accent/5">
                          <span className="text-6xl font-serif font-bold text-accent/20">
                            {chef.profile?.full_name?.charAt(0) || "C"}
                          </span>
                        </div>
                      )}
                      {chef.verified_at && (
                        <span className="absolute top-4 left-4 px-3 py-1 bg-accent text-accent-foreground text-xs font-semibold rounded-full shadow-soft">
                          ✓ Vérifié
                        </span>
                      )}
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[hsl(var(--overlay))]/60 to-transparent p-5">
                        {chef.review_count! > 0 && (
                          <div className="flex items-center gap-1.5 text-white">
                            <Star size={14} className="fill-accent text-accent" />
                            <span className="text-sm font-semibold">{chef.avg_rating?.toFixed(1)}</span>
                            <span className="text-white/60 text-sm">({chef.review_count} avis)</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="p-5">
                      <h3 className="text-lg font-serif font-bold text-foreground">
                        {chef.profile?.full_name || "Chef"}
                      </h3>
                      <p className="text-sm text-muted-foreground mt-0.5">
                        {chef.tagline || chef.specialty || "Chef à domicile"}
                      </p>
                      {chef.location && (
                        <div className="flex items-center gap-1.5 mt-2.5 text-sm text-muted-foreground">
                          <MapPin size={13} strokeWidth={1.5} />
                          {chef.location}
                        </div>
                      )}
                      {chef.cuisine_types && chef.cuisine_types.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {chef.cuisine_types.slice(0, 3).map(c => (
                            <span key={c} className="px-2.5 py-0.5 bg-accent/8 text-accent text-xs font-medium rounded-full">
                              {c}
                            </span>
                          ))}
                        </div>
                      )}
                      <div className="flex items-center justify-between mt-4 pt-3 border-t border-border">
                        {chef.price_from ? (
                          <p className="text-sm font-semibold text-foreground">
                            Dès {Number(chef.price_from)}€<span className="font-normal text-muted-foreground">/pers.</span>
                          </p>
                        ) : (
                          <p className="text-sm text-muted-foreground">Sur devis</p>
                        )}
                        <span className="inline-flex items-center gap-1 text-sm font-semibold text-transition-olive-red group-hover:gap-2 transition-all">
                          Découvrir <ArrowRight size={14} />
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ChefDiscovery;
