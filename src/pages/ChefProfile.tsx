import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
const sb = supabase as any;
import { useAuth } from "@/contexts/AuthContext";
import { Star, MapPin, Clock, Heart, ArrowLeft, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MenuDisplay from "@/components/chef/MenuDisplay";

const ChefProfile = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [chef, setChef] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [legacyMenus, setLegacyMenus] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeMenuTab, setActiveMenuTab] = useState("entree");
  const [hasNewMenus, setHasNewMenus] = useState(false);

  useEffect(() => {
    if (id) fetchChefData();
  }, [id]);

  const fetchChefData = async () => {
    const [chefRes, profileRes, menuRes, reviewRes] = await Promise.all([
      supabase.from("chef_profiles").select("id, user_id, location, tagline, travel_radius_km, years_experience, training, cuisine_types, verified_at, created_at, updated_at, price_from, specialty").eq("user_id", id!).single(),
      supabase.from("profiles").select("*").eq("user_id", id!).single(),
      supabase.from("chef_menus").select("*").eq("chef_id", id!),
      sb.from("reviews").select("*").eq("reviewee_id", id!).order("created_at", { ascending: false }),
    ]);

    setChef(chefRes.data);
    setProfile(profileRes.data);
    setLegacyMenus(menuRes.data || []);

    // Check if chef has new-style menus
    const { data: newMenus } = await sb.from("menus").select("id").eq("chef_id", id!).eq("is_published", true).limit(1);
    setHasNewMenus((newMenus || []).length > 0);
    setReviews(reviewRes.data || []);

    if (user) {
      const { data: fav } = await sb
        .from("favorites")
        .select("id")
        .eq("user_id", user.id)
        .eq("chef_id", id!)
        .maybeSingle();
      setIsFavorite(!!fav);
    }
    setLoading(false);
  };

  const toggleFavorite = async () => {
    if (!user) { navigate("/auth/login"); return; }
    if (isFavorite) {
      await sb.from("favorites").delete().eq("user_id", user.id).eq("chef_id", id!);
    } else {
      await sb.from("favorites").insert({ user_id: user.id, chef_id: id! });
    }
    setIsFavorite(!isFavorite);
  };

  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  const menuCategories = [
    { key: "entree", label: "Entrées" },
    { key: "plat", label: "Plats" },
    { key: "dessert", label: "Desserts" },
    { key: "amuse_bouche", label: "Amuse-bouches" },
    { key: "fromage", label: "Fromages" },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-20 flex items-center justify-center min-h-[60vh]">
          <div className="animate-pulse font-serif text-lg text-muted-foreground">Chargement...</div>
        </div>
      </div>
    );
  }

  if (!chef || !profile) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-20 flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <p className="font-serif text-xl text-foreground">Chef introuvable</p>
            <Link to="/chefs" className="text-accent hover:underline mt-2 inline-block text-sm">Retour aux chefs</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-20">
        {/* Hero */}
        <div className="bg-primary">
          <div className="container mx-auto px-6 lg:px-12 py-8">
            <Link to="/chefs" className="inline-flex items-center gap-2 text-primary-foreground/70 hover:text-primary-foreground text-sm transition-colors mb-8">
              <ArrowLeft size={16} /> Retour aux chefs
            </Link>
            <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-start">
              <div className="w-32 h-32 lg:w-40 lg:h-40 rounded-2xl overflow-hidden bg-primary-foreground/10 shrink-0">
                {profile.avatar_url ? (
                  <img src={profile.avatar_url} alt={profile.full_name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-4xl font-serif font-bold text-primary-foreground/30">{profile.full_name?.charAt(0)}</span>
                  </div>
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-start justify-between">
                  <div>
                    <h1 className="text-3xl lg:text-4xl font-serif font-bold text-primary-foreground">{profile.full_name}</h1>
                    <p className="text-primary-foreground/70 text-lg mt-1">{chef.tagline || chef.specialty}</p>
                  </div>
                  <button onClick={toggleFavorite} className="p-3 rounded-lg bg-primary-foreground/10 hover:bg-primary-foreground/20 transition-colors">
                    <Heart size={20} className={isFavorite ? "fill-accent text-accent" : "text-primary-foreground/60"} />
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-primary-foreground/70">
                  {chef.location && (
                    <span className="flex items-center gap-1.5"><MapPin size={14} /> {chef.location}</span>
                  )}
                  {chef.years_experience && (
                    <span className="flex items-center gap-1.5"><Clock size={14} /> {chef.years_experience} ans d'expérience</span>
                  )}
                  {avgRating && (
                    <span className="flex items-center gap-1.5">
                      <Star size={14} className="fill-accent text-accent" /> {avgRating} ({reviews.length} avis)
                    </span>
                  )}
                  {chef.verified_at && (
                    <span className="flex items-center gap-1.5 text-accent"><Check size={14} /> Vérifié</span>
                  )}
                </div>
                {chef.price_from && (
                  <p className="mt-4 text-primary-foreground font-semibold">
                    À partir de {Number(chef.price_from)}€<span className="font-normal text-primary-foreground/60">/personne</span>
                  </p>
                )}
                <div className="mt-6">
                  <Link
                    to={`/booking/${id}`}
                    className="inline-flex items-center justify-center px-8 py-3.5 text-sm font-semibold bg-accent text-accent-foreground hover:bg-terracotta-dark rounded-lg transition-colors"
                  >
                    Demander un devis
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-6 lg:px-12 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Main content */}
            <div className="lg:col-span-2 space-y-12">
              {/* Bio */}
              {profile.bio && (
                <div>
                  <h2 className="text-2xl font-serif font-bold text-foreground mb-4">À propos</h2>
                  <p className="text-muted-foreground leading-relaxed whitespace-pre-line">{profile.bio}</p>
                </div>
              )}

              {chef.training && (
                <div>
                  <h2 className="text-2xl font-serif font-bold text-foreground mb-4">Formation</h2>
                  <p className="text-muted-foreground leading-relaxed">{chef.training}</p>
                </div>
              )}

              {/* Cuisine types */}
              {chef.cuisine_types?.length > 0 && (
                <div>
                  <h2 className="text-2xl font-serif font-bold text-foreground mb-4">Spécialités</h2>
                  <div className="flex flex-wrap gap-2">
                    {chef.cuisine_types.map((t: string) => (
                      <span key={t} className="px-4 py-2 bg-accent/10 text-accent rounded-full text-sm font-medium">{t}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* New-style Menus */}
              {hasNewMenus && <MenuDisplay chefId={id!} />}

              {/* Legacy Sample Menus (fallback) */}
              {!hasNewMenus && legacyMenus.length > 0 && (
                <div>
                  <h2 className="text-2xl font-serif font-bold text-foreground mb-6">Exemples de menus</h2>
                  <div className="flex gap-2 mb-6 overflow-x-auto">
                    {menuCategories.filter(cat => legacyMenus.some(m => m.category === cat.key)).map(cat => (
                      <button
                        key={cat.key}
                        onClick={() => setActiveMenuTab(cat.key)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                          activeMenuTab === cat.key
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground hover:bg-muted/80"
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                  <div className="space-y-4">
                    {legacyMenus.filter(m => m.category === activeMenuTab).map(menu => (
                      <div key={menu.id} className="p-5 bg-card rounded-xl border border-border">
                        <h4 className="font-serif font-bold text-foreground">{menu.name}</h4>
                        {menu.description && (
                          <p className="text-sm text-muted-foreground mt-1">{menu.description}</p>
                        )}
                      </div>
                    ))}
                    {legacyMenus.filter(m => m.category === activeMenuTab).length === 0 && (
                      <p className="text-sm text-muted-foreground">Aucun plat dans cette catégorie.</p>
                    )}
                  </div>
                </div>
              )}

              {/* Reviews */}
              <div>
                <h2 className="text-2xl font-serif font-bold text-foreground mb-6">
                  Avis {reviews.length > 0 && `(${reviews.length})`}
                </h2>
                {reviews.length === 0 ? (
                  <p className="text-muted-foreground">Aucun avis pour le moment.</p>
                ) : (
                  <div className="space-y-6">
                    {reviews.map(review => (
                      <div key={review.id} className="p-6 bg-card rounded-xl border border-border">
                        <div className="flex gap-1 mb-3">
                          {Array.from({ length: review.rating }).map((_, i) => (
                            <Star key={i} size={14} className="fill-accent text-accent" />
                          ))}
                        </div>
                        {review.comment && (
                          <p className="text-foreground font-serif italic leading-relaxed">"{review.comment}"</p>
                        )}
                        <p className="text-xs text-muted-foreground mt-3">
                          {new Date(review.created_at).toLocaleDateString("fr-FR", { year: "numeric", month: "long", day: "numeric" })}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar - sticky booking CTA */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 bg-card p-6 rounded-xl border border-border shadow-soft space-y-4">
                <h3 className="font-serif font-bold text-foreground text-lg">Réserver {profile.full_name?.split(" ")[0]}</h3>
                {chef.price_from && (
                  <p className="text-2xl font-bold text-foreground">
                    {Number(chef.price_from)}€<span className="text-sm font-normal text-muted-foreground">/personne</span>
                  </p>
                )}
                <p className="text-sm text-muted-foreground">Prix final selon menu et nombre d'invités.</p>
                <Link
                  to={`/booking/${id}`}
                  className="inline-flex items-center justify-center w-full px-6 py-3.5 text-sm font-semibold bg-accent text-accent-foreground hover:bg-terracotta-dark rounded-lg transition-colors"
                >
                  Demander un devis
                </Link>
                {chef.travel_radius_km && (
                  <p className="text-xs text-muted-foreground text-center">
                    Se déplace dans un rayon de {chef.travel_radius_km} km
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ChefProfile;
