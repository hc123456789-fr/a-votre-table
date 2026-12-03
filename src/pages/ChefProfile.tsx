import { useState, useEffect, useMemo } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
const sb = supabase as any;
import { useAuth } from "@/contexts/AuthContext";
import { Star, MapPin, Clock, Heart, ArrowLeft, Check, BadgeCheck, Route } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MenuDisplay from "@/components/chef/MenuDisplay";
import ChefGallery from "@/components/chef/ChefGallery";
import StickyBookingBar from "@/components/chef/StickyBookingBar";
import { fetchPublicChefIdentities, fetchPublicChefBio } from "@/lib/chefPresentation";
import Seo from "@/components/Seo";
import { chefPageDescription, chefPageTitle } from "@/lib/site";

const REVIEWS_INITIAL = 6;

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
  const [reviewsShown, setReviewsShown] = useState(REVIEWS_INITIAL);

  useEffect(() => {
    if (id) fetchChefData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchChefData = async () => {
    if (!id) return;
    const [chefRes, profileRes, menuRes, reviewRes] = await Promise.all([
      supabase.from("chef_profiles").select("id, user_id, location, tagline, travel_radius_km, years_experience, training, cuisine_types, verified_at, created_at, updated_at, price_from, specialty").eq("user_id", id!).single(),
      Promise.all([fetchPublicChefIdentities([id]), fetchPublicChefBio(id)])
        .then(([identities, bio]) => {
          const identity = identities.get(id);
          return { data: identity ? { ...identity, bio } : null };
        }),
      supabase.from("chef_menus").select("*").eq("chef_id", id!),
      sb.from("reviews").select("rating, comment, created_at").eq("reviewee_id", id!).order("created_at", { ascending: false }),
    ]);

    setChef(chefRes.data);
    setProfile(profileRes.data);
    setLegacyMenus(menuRes.data || []);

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
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length)
    : null;

  const distribution = useMemo(() => {
    const buckets = [0, 0, 0, 0, 0]; // index 0 = 1★ ... 4 = 5★
    for (const r of reviews) {
      const idx = Math.min(4, Math.max(0, Math.round(r.rating) - 1));
      buckets[idx]++;
    }
    return buckets;
  }, [reviews]);

  const menuCategories = [
    { key: "entree", label: "Entrées" },
    { key: "plat", label: "Plats" },
    { key: "dessert", label: "Desserts" },
    { key: "amuse_bouche", label: "Amuse-bouches" },
    { key: "fromage", label: "Fromages" },
  ];

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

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
        <Seo title="Profil indisponible — À Votre Table" noindex />
        <Navbar />
        <div className="pt-20 flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <p className="font-serif text-xl text-foreground">Ce profil n'est pas disponible</p>
            <p className="mt-2 text-sm text-muted-foreground max-w-sm mx-auto">Ce chef n'existe pas ou son profil n'est pas encore public.</p>
            <Link to="/chefs" className="text-accent hover:underline mt-4 inline-flex items-center min-h-[44px] text-sm font-semibold">Voir les chefs disponibles</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Seo
        title={chefPageTitle(profile.full_name, chef.location)}
        description={chefPageDescription(profile.full_name, chef.location, chef.tagline || chef.specialty || profile.bio)}
        path={`/chefs/${id}`}
      />
      <Navbar />
      <main className="pt-20 pb-24 lg:pb-0">
        {/* Hero */}
        <div className="bg-primary">
          <div className="container mx-auto px-6 lg:px-12 py-8">
            {/* Breadcrumb */}
            <nav aria-label="Fil d'ariane" className="mb-4">
              <ol className="flex items-center gap-2 text-xs text-primary-foreground/60">
                <li><Link to="/" className="hover:text-primary-foreground transition-colors">Accueil</Link></li>
                <li aria-hidden>›</li>
                <li><Link to="/chefs" className="hover:text-primary-foreground transition-colors">Chefs</Link></li>
                <li aria-hidden>›</li>
                <li className="text-primary-foreground/80 truncate max-w-[200px]">{profile.full_name}</li>
              </ol>
            </nav>
            <Link to="/chefs" className="inline-flex items-center gap-2 text-primary-foreground/70 hover:text-primary-foreground text-sm transition-colors mb-8">
              <ArrowLeft size={16} /> Retour aux chefs
            </Link>
            <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-start">
              <div className="w-32 h-32 lg:w-40 lg:h-40 rounded-2xl overflow-hidden bg-primary-foreground/10 shrink-0">
                {profile.avatar_url ? (
                  <img src={profile.avatar_url} alt={profile.full_name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-4xl font-serif font-medium text-primary-foreground/30">{profile.full_name?.charAt(0)}</span>
                  </div>
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h1 className="text-3xl lg:text-4xl font-serif font-medium text-primary-foreground">{profile.full_name}</h1>
                    <p className="text-primary-foreground/70 text-lg mt-1">{chef.tagline || chef.specialty}</p>
                  </div>
                  <button onClick={toggleFavorite} aria-label={isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"} className="p-3 rounded-lg bg-primary-foreground/10 hover:bg-primary-foreground/20 transition-colors">
                    <Heart size={20} className={isFavorite ? "fill-accent text-accent" : "text-primary-foreground/60"} />
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-primary-foreground/70">
                  {chef.location && (
                    <span className="flex items-center gap-1.5"><MapPin size={14} /> {chef.location}</span>
                  )}
                  {chef.years_experience != null && (
                    <span className="flex items-center gap-1.5"><Clock size={14} /> {chef.years_experience} ans d'expérience</span>
                  )}
                  {avgRating !== null && (
                    <span className="flex items-center gap-1.5 text-primary-foreground">
                      <Star size={14} className="fill-accent text-accent" />
                      <strong className="font-semibold">{avgRating.toFixed(1)}</strong>
                      <span className="text-primary-foreground/70">({reviews.length} avis)</span>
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
                    className="inline-flex items-center justify-center px-8 py-3.5 text-sm font-semibold btn-brand-olive rounded-lg"
                  >
                    Vérifier les disponibilités
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sticky tabs (mobile) */}
        <div className="sticky top-20 z-30 bg-background/95 backdrop-blur border-b border-border lg:hidden">
          <div className="container mx-auto px-6">
            <div className="flex gap-1 overflow-x-auto -mb-px">
              {[
                { id: "about", label: "À propos" },
                { id: "menus", label: "Menus" },
                { id: "photos", label: "Photos" },
                { id: "reviews", label: "Avis" },
              ].map(t => (
                <button
                  key={t.id}
                  onClick={() => scrollTo(t.id)}
                  className="px-4 py-3 text-sm font-medium text-muted-foreground hover:text-foreground whitespace-nowrap"
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="container mx-auto px-6 lg:px-12 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2 space-y-12">
              {/* Reassurance strip */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {chef.verified_at && (
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-accent/5 border border-accent/10">
                    <BadgeCheck size={18} className="text-accent shrink-0" />
                    <span className="text-xs font-medium text-foreground">Profil vérifié</span>
                  </div>
                )}
                {chef.years_experience != null && (
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50 border border-border">
                    <Clock size={18} className="text-muted-foreground shrink-0" />
                    <span className="text-xs font-medium text-foreground">{chef.years_experience} ans d'expérience</span>
                  </div>
                )}
                {chef.travel_radius_km && (
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50 border border-border">
                    <Route size={18} className="text-muted-foreground shrink-0" />
                    <span className="text-xs font-medium text-foreground">Rayon {chef.travel_radius_km} km</span>
                  </div>
                )}
              </div>

              {/* Gallery */}
              <section id="photos" className="scroll-mt-32">
                <ChefGallery chefId={id!} fallbackAvatarUrl={profile.avatar_url} chefName={profile.full_name} />
              </section>

              {/* About */}
              <section id="about" className="scroll-mt-32 space-y-8">
                {profile.bio && (
                  <div>
                    <h2 className="text-2xl font-serif font-medium text-foreground mb-4">À propos</h2>
                    <p className="text-muted-foreground leading-relaxed whitespace-pre-line">{profile.bio}</p>
                  </div>
                )}

                {chef.training && (
                  <div>
                    <h2 className="text-2xl font-serif font-medium text-foreground mb-4">Formation</h2>
                    <p className="text-muted-foreground leading-relaxed">{chef.training}</p>
                  </div>
                )}

                {chef.cuisine_types?.length > 0 && (
                  <div>
                    <h2 className="text-2xl font-serif font-medium text-foreground mb-4">Spécialités</h2>
                    <div className="flex flex-wrap gap-2">
                      {chef.cuisine_types.map((t: string) => (
                        <span key={t} className="px-4 py-2 bg-accent/10 text-accent rounded-full text-sm font-medium">{t}</span>
                      ))}
                    </div>
                  </div>
                )}
              </section>

              {/* Menus */}
              <section id="menus" className="scroll-mt-32">
                {hasNewMenus && <MenuDisplay chefId={id!} />}
                {!hasNewMenus && legacyMenus.length > 0 && (
                  <div>
                    <h2 className="text-2xl font-serif font-medium text-foreground mb-6">Exemples de menus</h2>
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
                        <div key={menu.id} className="p-5 bg-card rounded-2xl border border-border/70 shadow-soft">
                          <h4 className="font-serif font-medium text-foreground">{menu.name}</h4>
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
              </section>

              {/* Reviews */}
              <section id="reviews" className="scroll-mt-32">
                <h2 className="text-2xl font-serif font-medium text-foreground mb-6">
                  Avis {reviews.length > 0 && `(${reviews.length})`}
                </h2>
                {reviews.length === 0 ? (
                  <p className="text-muted-foreground">Aucun avis pour le moment.</p>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-6 mb-8 p-6 bg-card rounded-2xl border border-border/70 shadow-soft">
                      <div className="text-center sm:text-left">
                        <div className="text-4xl font-serif font-medium text-foreground">{avgRating!.toFixed(1)}</div>
                        <div className="flex gap-0.5 mt-1 justify-center sm:justify-start">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} size={14} className={i < Math.round(avgRating!) ? "fill-accent text-accent" : "text-muted"} />
                          ))}
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">{reviews.length} avis</div>
                      </div>
                      <div className="space-y-1.5">
                        {[5, 4, 3, 2, 1].map(star => {
                          const count = distribution[star - 1];
                          const pct = reviews.length ? (count / reviews.length) * 100 : 0;
                          return (
                            <div key={star} className="flex items-center gap-3 text-xs">
                              <span className="w-6 text-muted-foreground">{star}★</span>
                              <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                                <div className="h-full bg-accent" style={{ width: `${pct}%` }} />
                              </div>
                              <span className="w-6 text-right text-muted-foreground">{count}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-6">
                      {reviews.slice(0, reviewsShown).map((review, i) => (
                        <div key={i} className="p-6 bg-card rounded-2xl border border-border/70 shadow-soft">
                          <div className="flex gap-1 mb-3">
                            {Array.from({ length: review.rating }).map((_, j) => (
                              <Star key={j} size={14} className="fill-accent text-accent" />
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

                    {reviewsShown < reviews.length && (
                      <div className="text-center mt-6">
                        <button
                          onClick={() => setReviewsShown(reviews.length)}
                          className="text-sm font-semibold text-accent hover:underline"
                        >
                          Voir tous les avis ({reviews.length})
                        </button>
                      </div>
                    )}
                  </>
                )}
              </section>
            </div>

            {/* Sidebar - sticky booking CTA (desktop) */}
            <div className="lg:col-span-1 hidden lg:block">
              <div className="sticky top-24 bg-card p-6 rounded-xl border border-border shadow-soft space-y-4">
                <h3 className="font-serif font-medium text-foreground text-lg">Réserver {profile.full_name?.split(" ")[0]}</h3>
                {chef.price_from && (
                  <p className="text-2xl font-bold text-foreground">
                    {Number(chef.price_from)}€<span className="text-sm font-normal text-muted-foreground">/personne</span>
                  </p>
                )}
                <p className="text-sm text-muted-foreground">Prix final selon menu et nombre d'invités.</p>
                <Link
                  to={`/booking/${id}`}
                  className="inline-flex items-center justify-center w-full px-6 py-3.5 text-sm font-semibold btn-brand-olive rounded-lg"
                >
                  Vérifier les disponibilités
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
      <StickyBookingBar chefId={id!} priceFrom={chef.price_from} />
      <Footer />
    </div>
  );
};

export default ChefProfile;
