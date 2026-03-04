import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

const sb = supabase as any;
import { Star, MapPin, ArrowRight, Search, SlidersHorizontal, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
  const [chefs, setChefs] = useState<ChefData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [locationFilter, setLocationFilter] = useState<string>("");
  const [cuisineFilter, setCuisineFilter] = useState<string>("");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchChefs();
  }, [locationFilter, cuisineFilter]);

  const fetchChefs = async () => {
    setLoading(true);
    let query = supabase
      .from("chef_profiles")
      .select("*");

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
            ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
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

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-20">
        {/* Header */}
        <div className="bg-primary py-16 lg:py-24">
          <div className="container mx-auto px-6 lg:px-12 text-center">
            <h1 className="text-4xl lg:text-6xl font-serif font-bold text-primary-foreground tracking-tight">
              Nos Chefs
            </h1>
            <p className="mt-4 text-primary-foreground/70 text-lg max-w-lg mx-auto">
              Trouvez le chef parfait pour votre prochaine expérience culinaire.
            </p>

            {/* Search */}
            <div className="mt-10 max-w-2xl mx-auto flex gap-3">
              <div className="relative flex-1">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Rechercher un chef, une spécialité..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12 h-12 bg-background border-0 rounded-lg text-foreground"
                />
              </div>
              <Button
                variant="outline"
                size="icon"
                className="h-12 w-12 bg-background border-0 rounded-lg"
                onClick={() => setShowFilters(!showFilters)}
              >
                <SlidersHorizontal size={18} />
              </Button>
            </div>

            {/* Filters */}
            {showFilters && (
              <div className="mt-4 max-w-2xl mx-auto flex flex-col sm:flex-row gap-3 animate-fade-in">
                <Select value={locationFilter} onValueChange={setLocationFilter}>
                  <SelectTrigger className="bg-background border-0 rounded-lg h-11">
                    <SelectValue placeholder="Ville" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Toutes les villes</SelectItem>
                    {locations.map(l => (
                      <SelectItem key={l} value={l}>{l}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={cuisineFilter} onValueChange={setCuisineFilter}>
                  <SelectTrigger className="bg-background border-0 rounded-lg h-11">
                    <SelectValue placeholder="Type de cuisine" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Toutes les cuisines</SelectItem>
                    {cuisineTypes.map(c => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {(locationFilter || cuisineFilter) && (
                  <Button variant="ghost" size="sm" onClick={() => { setLocationFilter(""); setCuisineFilter(""); }} className="text-primary-foreground/70 hover:text-primary-foreground">
                    <X size={14} className="mr-1" /> Effacer
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Chef Grid */}
        <div className="container mx-auto px-6 lg:px-12 py-16">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="bg-card rounded-xl overflow-hidden animate-pulse">
                  <div className="aspect-[3/4] bg-muted" />
                  <div className="p-6 space-y-3">
                    <div className="h-5 bg-muted rounded w-2/3" />
                    <div className="h-4 bg-muted rounded w-1/2" />
                    <div className="h-4 bg-muted rounded w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredChefs.length === 0 ? (
            <div className="text-center py-24">
              <p className="text-xl font-serif text-muted-foreground">Aucun chef trouvé</p>
              <p className="text-sm text-muted-foreground mt-2">Essayez de modifier vos filtres</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredChefs.map((chef) => (
                <Link
                  key={chef.user_id}
                  to={`/chefs/${chef.user_id}`}
                  className="group bg-card rounded-xl overflow-hidden shadow-soft hover:shadow-card transition-all duration-300 hover:-translate-y-1"
                >
                  <div className="relative overflow-hidden aspect-[4/5] bg-muted">
                    {chef.profile?.avatar_url ? (
                      <img
                        src={chef.profile.avatar_url}
                        alt={chef.profile.full_name || "Chef"}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-primary/10">
                        <span className="text-5xl font-serif font-bold text-primary/30">
                          {chef.profile?.full_name?.charAt(0) || "C"}
                        </span>
                      </div>
                    )}
                    {chef.verified_at && (
                      <span className="absolute top-4 left-4 px-3 py-1 bg-primary text-primary-foreground text-xs font-semibold rounded-full">
                        Vérifié
                      </span>
                    )}
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[hsl(var(--overlay))]/60 to-transparent p-6">
                      {chef.review_count! > 0 && (
                        <div className="flex items-center gap-1.5 text-white">
                          <Star size={14} className="fill-accent text-accent" />
                          <span className="text-sm font-semibold">{chef.avg_rating?.toFixed(1)}</span>
                          <span className="text-white/60 text-sm">({chef.review_count} avis)</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-serif font-bold text-foreground">
                      {chef.profile?.full_name || "Chef"}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {chef.tagline || chef.specialty || "Chef à domicile"}
                    </p>
                    {chef.location && (
                      <div className="flex items-center gap-1.5 mt-3 text-sm text-muted-foreground">
                        <MapPin size={14} />
                        {chef.location}
                      </div>
                    )}
                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
                      {chef.price_from ? (
                        <p className="text-sm font-semibold text-foreground">
                          À partir de {Number(chef.price_from)}€<span className="font-normal text-muted-foreground">/pers.</span>
                        </p>
                      ) : (
                        <p className="text-sm text-muted-foreground">Sur devis</p>
                      )}
                      <span className="inline-flex items-center gap-1 text-sm font-semibold text-accent group-hover:gap-2 transition-all">
                        Voir <ArrowRight size={14} />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ChefDiscovery;
