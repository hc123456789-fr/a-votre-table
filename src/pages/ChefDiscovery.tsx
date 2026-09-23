import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { format, parseISO } from "date-fns";
import { fr } from "date-fns/locale";
import { supabase } from "@/integrations/supabase/client";
const sb = supabase as any;
import { Star, MapPin, ArrowRight, Search, SlidersHorizontal, X, ChefHat, BadgeCheck, CalendarIcon, Users, CalendarCheck, CalendarClock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet";
import { useScrollFadeIn } from "@/hooks/useScrollFadeIn";
import { useMergedSearchParams } from "@/hooks/useMergedSearchParams";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  SERVICE_TYPES, getServiceLabel, isServiceSlug,
  EVENT_TYPES, DIETARY_OPTIONS, EXTRA_SERVICES, TaxonomyOption,
  getEventTypeLabel, getDietaryLabel, getExtraServiceLabel,
} from "@/lib/services";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const cuisineTypes = [
  "Française", "Italienne", "Japonaise", "Méditerranéenne", "Fusion",
  "Asiatique", "Nordique", "Végétarienne", "Moyen-Orient"
];

const locations = [
  "Paris", "Lyon", "Marseille", "Bordeaux", "Toulouse", "Nice", "Nantes", "Strasbourg", "Lille"
];

type SortKey = "best" | "price_asc" | "experience";

const DEFAULTS = {
  ville: "",
  cuisine: "",
  service: "",
  budget_max: "",
  experience_min: "",
  verified: "",
  note_min: "",
  date: "",
  convives: "",
  evenement: "",
  regimes: "",
  services_sup: "",
  tri: "best",
};

const splitList = (v: string, allowed: TaxonomyOption[]) =>
  v ? v.split(",").filter((s) => allowed.some((o) => o.slug === s)) : [];

interface ChefData {
  user_id: string;
  specialty: string | null;
  tagline: string | null;
  location: string | null;
  price_from: number | null;
  cuisine_types: string[] | null;
  service_types?: string[] | null;
  years_experience: number | null;
  verified_at: string | null;
  availability?: "confirmed" | "unknown";
  profile?: {
    full_name: string | null;
    avatar_url: string | null;
  };
  avg_rating?: number;
  review_count?: number;
}

const ChefDiscovery = () => {
  const { searchParams, patch } = useMergedSearchParams(DEFAULTS);
  const isMobile = useIsMobile();
  const [chefs, setChefs] = useState<ChefData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [advancedOpen, setAdvancedOpen] = useState(false);

  const locationFilter = searchParams.get("ville") ?? "";
  const cuisineFilter = searchParams.get("cuisine") ?? "";
  const serviceFilter = searchParams.get("service") ?? "";
  const budgetMax = searchParams.get("budget_max") ?? "";
  const experienceMin = searchParams.get("experience_min") ?? "";
  const verifiedOnly = searchParams.get("verified") === "1";
  const noteMin = searchParams.get("note_min") ?? "";
  const sort = (searchParams.get("tri") as SortKey) || "best";
  const rawDate = searchParams.get("date") ?? "";
  const dateFilter = /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : "";
  const rawGuests = searchParams.get("convives") ?? "";
  const guests = /^\d+$/.test(rawGuests) && Number(rawGuests) > 0 ? rawGuests : "";
  const eventParam = searchParams.get("evenement") ?? "";
  const dietParam = searchParams.get("regimes") ?? "";
  const extrasParam = searchParams.get("services_sup") ?? "";
  const eventFilter = useMemo(() => splitList(eventParam, EVENT_TYPES), [eventParam]);
  const dietFilter = useMemo(() => splitList(dietParam, DIETARY_OPTIONS), [dietParam]);
  const extrasFilter = useMemo(() => splitList(extrasParam, EXTRA_SERVICES), [extrasParam]);
  const advancedCount = eventFilter.length + dietFilter.length + extrasFilter.length;

  const toggleIn = (key: string, current: string[], slug: string) => {
    const next = current.includes(slug) ? current.filter((s) => s !== slug) : [...current, slug];
    patch({ [key]: next.join(",") });
  };

  const [showFilters, setShowFilters] = useState<boolean>(
    () => Boolean(locationFilter || cuisineFilter || serviceFilter || budgetMax || experienceMin || verifiedOnly || noteMin || dateFilter || guests)
  );

  const heroFade = useScrollFadeIn(0.05);
  const gridFade = useScrollFadeIn();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      let query = sb
        .from("chef_profiles")
        .select("id, user_id, location, tagline, travel_radius_km, years_experience, training, cuisine_types, service_types, event_types, dietary_options, extra_services, verified_at, created_at, updated_at, price_from, specialty");

      if (locationFilter) query = query.ilike("location", `%${locationFilter}%`);
      if (cuisineFilter) query = query.contains("cuisine_types", [cuisineFilter]);
      if (serviceFilter && isServiceSlug(serviceFilter)) query = query.contains("service_types", [serviceFilter]);
      if (budgetMax) query = query.lte("price_from", Number(budgetMax));
      if (experienceMin) query = query.gte("years_experience", Number(experienceMin));
      if (verifiedOnly) query = query.not("verified_at", "is", null);
      // Filtres avancés : n'excluent que lorsqu'ils sont activés
      if (eventFilter.length) query = query.contains("event_types", eventFilter);
      if (dietFilter.length) query = query.contains("dietary_options", dietFilter);
      if (extrasFilter.length) query = query.contains("extra_services", extrasFilter);

      const { data: chefProfiles } = await query;
      if (cancelled) return;

      let list: ChefData[] = chefProfiles || [];
      const ids = list.map((c) => c.user_id);

      // Convives : au moins un menu publié compatible (max_guests NULL = non renseigné)
      if (guests && ids.length) {
        const n = Number(guests);
        const { data: menus } = await sb
          .from("menus")
          .select("chef_id, min_guests, max_guests")
          .eq("is_published", true)
          .in("chef_id", ids);
        const ok = new Set<string>(
          (menus || [])
            .filter((m: any) => (m.min_guests == null || m.min_guests <= n) && (m.max_guests == null || m.max_guests >= n))
            .map((m: any) => m.chef_id)
        );
        list = list.filter((c) => ok.has(c.user_id));
      }

      // Date : indisponible explicite → exclu ; disponible → prioritaire ; sinon « à confirmer »
      if (dateFilter && list.length) {
        const { data: avail } = await sb
          .from("chef_availability")
          .select("chef_id, available")
          .eq("date", dateFilter)
          .in("chef_id", list.map((c) => c.user_id));
        const map = new Map<string, boolean>((avail || []).map((a: any) => [a.chef_id, a.available]));
        list = list
          .filter((c) => map.get(c.user_id) !== false)
          .map((c) => ({ ...c, availability: map.get(c.user_id) === true ? "confirmed" : "unknown" }));
      }

      const enriched = await Promise.all(
        list.map(async (chef) => {
          const { data: profile } = await supabase
            .from("profiles")
            .select("full_name, avatar_url")
            .eq("user_id", chef.user_id)
            .maybeSingle();
          const { data: reviews } = await sb
            .from("reviews")
            .select("rating")
            .eq("reviewee_id", chef.user_id);
          const avg = reviews?.length
            ? reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / reviews.length
            : 0;
          return { ...chef, profile: profile || undefined, avg_rating: avg, review_count: reviews?.length || 0 };
        })
      );
      if (!cancelled) {
        setChefs(enriched);
        setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [locationFilter, cuisineFilter, serviceFilter, budgetMax, experienceMin, verifiedOnly, dateFilter, guests, eventParam, dietParam, extrasParam]);

  const processedChefs = useMemo(() => {
    let list = chefs;
    if (noteMin) {
      const min = Number(noteMin);
      list = list.filter(c => (c.review_count ?? 0) > 0 && (c.avg_rating ?? 0) >= min);
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(c =>
        c.profile?.full_name?.toLowerCase().includes(q) ||
        c.specialty?.toLowerCase().includes(q) ||
        c.tagline?.toLowerCase().includes(q) ||
        c.location?.toLowerCase().includes(q)
      );
    }

    const sorted = [...list];
    const availRank = (c: ChefData) => (c.availability === "confirmed" ? 1 : 0);
    if (sort === "price_asc") {
      sorted.sort((a, b) => {
        const ap = a.price_from == null ? Infinity : Number(a.price_from);
        const bp = b.price_from == null ? Infinity : Number(b.price_from);
        if (dateFilter && availRank(a) !== availRank(b)) return availRank(b) - availRank(a);
        return ap - bp;
      });
    } else if (sort === "experience") {
      sorted.sort((a, b) => {
        const ae = a.years_experience == null ? -1 : a.years_experience;
        const be = b.years_experience == null ? -1 : b.years_experience;
        if (dateFilter && availRank(a) !== availRank(b)) return availRank(b) - availRank(a);
        return be - ae;
      });
    } else {
      // best: verified first, review_count desc, avg_rating desc, nulls last
      sorted.sort((a, b) => {
        if (dateFilter && availRank(a) !== availRank(b)) return availRank(b) - availRank(a);
        const av = a.verified_at ? 1 : 0;
        const bv = b.verified_at ? 1 : 0;
        if (av !== bv) return bv - av;
        const ac = a.review_count ?? 0;
        const bc = b.review_count ?? 0;
        if (ac !== bc) return bc - ac;
        const ar = a.avg_rating ?? 0;
        const br = b.avg_rating ?? 0;
        return br - ar;
      });
    }
    return sorted;
  }, [chefs, noteMin, searchQuery, sort, dateFilter]);

  const hasActiveFilters = Boolean(
    locationFilter || cuisineFilter || serviceFilter || budgetMax || experienceMin || verifiedOnly || noteMin ||
    dateFilter || guests || advancedCount > 0
  );

  const activeChips: { label: string; onRemove: () => void }[] = [];
  if (locationFilter) activeChips.push({ label: `Ville : ${locationFilter}`, onRemove: () => patch({ ville: "" }) });
  if (serviceFilter) activeChips.push({ label: `Prestation : ${getServiceLabel(serviceFilter)}`, onRemove: () => patch({ service: "" }) });
  if (cuisineFilter) activeChips.push({ label: `Cuisine : ${cuisineFilter}`, onRemove: () => patch({ cuisine: "" }) });
  if (budgetMax) activeChips.push({ label: `Budget ≤ ${budgetMax}€/pers.`, onRemove: () => patch({ budget_max: "" }) });
  if (experienceMin) activeChips.push({ label: `Expérience ≥ ${experienceMin} ans`, onRemove: () => patch({ experience_min: "" }) });
  if (verifiedOnly) activeChips.push({ label: "Vérifiés uniquement", onRemove: () => patch({ verified: "" }) });
  if (dateFilter) activeChips.push({ label: `Date : ${format(parseISO(dateFilter), "d MMM yyyy", { locale: fr })}`, onRemove: () => patch({ date: "" }) });
  if (guests) activeChips.push({ label: `${guests} convive${Number(guests) > 1 ? "s" : ""}`, onRemove: () => patch({ convives: "" }) });
  eventFilter.forEach((s) => activeChips.push({ label: getEventTypeLabel(s), onRemove: () => toggleIn("evenement", eventFilter, s) }));
  dietFilter.forEach((s) => activeChips.push({ label: getDietaryLabel(s), onRemove: () => toggleIn("regimes", dietFilter, s) }));
  extrasFilter.forEach((s) => activeChips.push({ label: getExtraServiceLabel(s), onRemove: () => toggleIn("services_sup", extrasFilter, s) }));
  if (noteMin) activeChips.push({ label: `Note ≥ ${noteMin}★`, onRemove: () => patch({ note_min: "" }) });

  const resetAll = () => patch({
    ville: "", cuisine: "", service: "", budget_max: "", experience_min: "", verified: "", note_min: "",
    date: "", convives: "", evenement: "", regimes: "", services_sup: "",
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-20">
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

            <div className="mt-10 max-w-2xl mx-auto">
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
                  aria-label="Afficher les filtres"
                >
                  <SlidersHorizontal size={18} />
                </Button>
              </div>

              {showFilters && (
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 animate-fade-in">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className={`h-11 justify-start rounded-xl border-border bg-background font-normal ${dateFilter ? "text-foreground" : "text-muted-foreground"}`}>
                        <CalendarIcon size={16} className="mr-2" />
                        {dateFilter ? format(parseISO(dateFilter), "d MMMM yyyy", { locale: fr }) : "Date de l'événement"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        locale={fr}
                        selected={dateFilter ? parseISO(dateFilter) : undefined}
                        onSelect={(d) => patch({ date: d ? format(d, "yyyy-MM-dd") : "" })}
                        disabled={(d) => d < new Date(new Date().setHours(0, 0, 0, 0))}
                        initialFocus
                        className="p-3 pointer-events-auto"
                      />
                    </PopoverContent>
                  </Popover>
                  <div className="relative">
                    <Users size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      type="number"
                      min={1}
                      inputMode="numeric"
                      placeholder="Nombre de convives"
                      aria-label="Nombre de convives"
                      value={guests}
                      onChange={(e) => patch({ convives: e.target.value.replace(/\D/g, "") })}
                      className="pl-11 h-11 bg-background border-border rounded-xl"
                    />
                  </div>
                  <Select value={locationFilter || "__all"} onValueChange={(v) => patch({ ville: v === "__all" ? "" : v })}>
                    <SelectTrigger className="bg-background border-border rounded-xl h-11"><SelectValue placeholder="🏙️ Ville" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__all">Toutes les villes</SelectItem>
                      {locations.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Select value={serviceFilter || "__all"} onValueChange={(v) => patch({ service: v === "__all" ? "" : v })}>
                    <SelectTrigger className="bg-background border-border rounded-xl h-11"><SelectValue placeholder="🍽️ Type de prestation" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__all">Toutes les prestations</SelectItem>
                      {SERVICE_TYPES.map(s => <SelectItem key={s.slug} value={s.slug}>{s.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Select value={cuisineFilter || "__all"} onValueChange={(v) => patch({ cuisine: v === "__all" ? "" : v })}>
                    <SelectTrigger className="bg-background border-border rounded-xl h-11"><SelectValue placeholder="🍳 Cuisine" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__all">Toutes les cuisines</SelectItem>
                      {cuisineTypes.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Select value={budgetMax || "__all"} onValueChange={(v) => patch({ budget_max: v === "__all" ? "" : v })}>
                    <SelectTrigger className="bg-background border-border rounded-xl h-11"><SelectValue placeholder="💶 Budget max / pers." /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__all">Tous les budgets</SelectItem>
                      <SelectItem value="50">≤ 50€</SelectItem>
                      <SelectItem value="80">≤ 80€</SelectItem>
                      <SelectItem value="120">≤ 120€</SelectItem>
                      <SelectItem value="200">≤ 200€</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={experienceMin || "__all"} onValueChange={(v) => patch({ experience_min: v === "__all" ? "" : v })}>
                    <SelectTrigger className="bg-background border-border rounded-xl h-11"><SelectValue placeholder="⏱️ Expérience min." /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__all">Toute expérience</SelectItem>
                      <SelectItem value="3">≥ 3 ans</SelectItem>
                      <SelectItem value="5">≥ 5 ans</SelectItem>
                      <SelectItem value="10">≥ 10 ans</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={noteMin || "__all"} onValueChange={(v) => patch({ note_min: v === "__all" ? "" : v })}>
                    <SelectTrigger className="bg-background border-border rounded-xl h-11"><SelectValue placeholder="⭐ Note min." /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__all">Toutes les notes</SelectItem>
                      <SelectItem value="3">≥ 3★</SelectItem>
                      <SelectItem value="4">≥ 4★</SelectItem>
                      <SelectItem value="4.5">≥ 4,5★</SelectItem>
                    </SelectContent>
                  </Select>
                  <div className="flex items-center justify-between gap-3 h-11 px-4 rounded-xl border border-border bg-background">
                    <Label htmlFor="verified-only" className="text-sm text-foreground flex items-center gap-2 cursor-pointer">
                      <BadgeCheck size={16} className="text-accent" /> Vérifiés uniquement
                    </Label>
                    <Switch
                      id="verified-only"
                      checked={verifiedOnly}
                      onCheckedChange={(v) => patch({ verified: v ? "1" : "" })}
                    />
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => setAdvancedOpen(true)}
                    className="h-11 rounded-xl border-border bg-background justify-between font-normal"
                  >
                    <span className="flex items-center gap-2"><SlidersHorizontal size={16} /> Filtres avancés</span>
                    {advancedCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-accent text-accent-foreground text-xs font-semibold">{advancedCount}</span>
                    )}
                  </Button>
                </div>
              )}

              {(activeChips.length > 0 || hasActiveFilters) && (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {activeChips.map((c, i) => (
                    <button
                      key={i}
                      onClick={c.onRemove}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent/10 text-accent text-xs font-medium hover:bg-accent/15 transition-colors"
                    >
                      {c.label} <X size={12} />
                    </button>
                  ))}
                  {hasActiveFilters && (
                    <Button variant="ghost" size="sm" onClick={resetAll} className="text-muted-foreground hover:text-foreground h-7">
                      <X size={14} className="mr-1" /> Tout effacer
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="container mx-auto px-6 lg:px-12 py-16 lg:py-20">
          <div ref={gridFade.ref} style={gridFade.style}>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-8">
              <p className="text-sm text-muted-foreground">
                {loading ? "Recherche…" : `${processedChefs.length} chef${processedChefs.length > 1 ? "s" : ""} trouvé${processedChefs.length > 1 ? "s" : ""}`}
              </p>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Trier par</span>
                <Select value={sort} onValueChange={(v) => patch({ tri: v })}>
                  <SelectTrigger className="w-[180px] h-10 bg-background border-border rounded-lg">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="best">Mieux notés</SelectItem>
                    <SelectItem value="price_asc">Prix croissant</SelectItem>
                    <SelectItem value="experience">Expérience</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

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
            ) : processedChefs.length === 0 ? (
              <div className="text-center py-24">
                <div className="w-16 h-16 bg-accent/10 rounded-2xl flex items-center justify-center mx-auto mb-5">
                  <ChefHat size={32} className="text-accent" />
                </div>
                <p className="text-xl font-serif font-bold text-foreground">Aucun chef trouvé</p>
                <p className="text-sm text-muted-foreground mt-2 max-w-sm mx-auto">
                  Essayez d'assouplir vos filtres ou votre recherche pour découvrir nos talents.
                </p>
                {hasActiveFilters && (
                  <Button onClick={resetAll} variant="outline" className="mt-6">
                    Réinitialiser les filtres
                  </Button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                {processedChefs.map((chef) => (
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
                        {chef.review_count! > 0 ? (
                          <div className="flex items-center gap-1.5 text-white">
                            <Star size={14} className="fill-accent text-accent" />
                            <span className="text-sm font-semibold">{chef.avg_rating?.toFixed(1)}</span>
                            <span className="text-white/60 text-sm">({chef.review_count} avis)</span>
                          </div>
                        ) : (
                          <span className="text-xs font-medium text-white/80">Nouveau chef</span>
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
                      {dateFilter && (
                        chef.availability === "confirmed" ? (
                          <div className="inline-flex items-center gap-1.5 mt-2.5 px-2.5 py-0.5 rounded-full bg-accent/10 text-accent text-xs font-medium">
                            <CalendarCheck size={12} /> Disponible le {format(parseISO(dateFilter), "d MMM", { locale: fr })}
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5 mt-2.5 px-2.5 py-0.5 rounded-full bg-muted text-muted-foreground text-xs font-medium">
                            <CalendarClock size={12} /> Disponibilité à confirmer
                          </div>
                        )
                      )}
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
      <Sheet open={advancedOpen} onOpenChange={setAdvancedOpen}>
        <SheetContent
          side={isMobile ? "bottom" : "right"}
          className={isMobile ? "h-[100dvh] overflow-y-auto" : "w-full sm:max-w-md overflow-y-auto"}
        >
          <SheetHeader>
            <SheetTitle className="font-serif text-2xl">Filtres avancés</SheetTitle>
          </SheetHeader>
          <div className="mt-6 space-y-8">
            {([
              { key: "evenement", title: "Type d'événement", options: EVENT_TYPES, current: eventFilter },
              { key: "regimes", title: "Régimes alimentaires", options: DIETARY_OPTIONS, current: dietFilter },
              { key: "services_sup", title: "Services complémentaires", options: EXTRA_SERVICES, current: extrasFilter },
            ] as const).map((group) => (
              <section key={group.key}>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">{group.title}</h3>
                <div className="flex flex-wrap gap-2">
                  {group.options.map((o) => {
                    const active = group.current.includes(o.slug);
                    return (
                      <button
                        key={o.slug}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleIn(group.key, [...group.current], o.slug)}
                        className={`px-3.5 py-1.5 rounded-full border text-sm transition-colors ${active ? "bg-accent text-accent-foreground border-accent" : "bg-background border-border text-foreground hover:border-accent"}`}
                      >
                        {o.label}
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
          <SheetFooter className="mt-8 flex-row gap-3 sm:justify-between">
            <Button
              variant="ghost"
              onClick={() => patch({ evenement: "", regimes: "", services_sup: "" })}
              disabled={advancedCount === 0}
            >
              Effacer
            </Button>
            <Button onClick={() => setAdvancedOpen(false)} className="flex-1 sm:flex-none">
              {loading ? "Recherche…" : `Voir ${processedChefs.length} chef${processedChefs.length > 1 ? "s" : ""}`}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
      <Footer />
    </div>
  );
};

export default ChefDiscovery;
