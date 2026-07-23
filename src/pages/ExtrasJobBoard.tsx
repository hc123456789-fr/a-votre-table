import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
const sb = supabase as any;
import { useAuth } from "@/contexts/AuthContext";
import { Briefcase, SlidersHorizontal, X, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useScrollFadeIn } from "@/hooks/useScrollFadeIn";
import { useMergedSearchParams } from "@/hooks/useMergedSearchParams";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { JobCard, JobCardSkeleton, type Job } from "@/components/extras/JobCard";

const roleLabels: Record<string, string> = {
  commis: "Commis",
  serveur: "Serveur",
  plongeur: "Plongeur",
  mise_en_place: "Mise en place",
  barman: "Barman",
  autre: "Autre",
};

const DEFAULTS = { role: "", ville: "", pay_min: "", periode: "all", tri: "date_asc" };

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

const endOfWeek = () => {
  const d = new Date();
  const day = d.getDay(); // 0 Sun..6 Sat
  const daysUntilSunday = (7 - day) % 7;
  const end = new Date(d);
  end.setDate(d.getDate() + daysUntilSunday);
  end.setHours(23, 59, 59, 999);
  return end;
};

const endOfMonth = () => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);
};

const ExtrasJobBoard = () => {
  const { user, roles } = useAuth();
  const { toast } = useToast();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [myApplications, setMyApplications] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [applyingId, setApplyingId] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [tab, setTab] = useState<"browse" | "applied">("browse");
  const heroFade = useScrollFadeIn(0.05);
  const listFade = useScrollFadeIn();

  const { searchParams, patch } = useMergedSearchParams(DEFAULTS);
  const roleFilter = searchParams.get("role") ?? "";
  const villeFilter = searchParams.get("ville") ?? "";
  const payMinFilter = searchParams.get("pay_min") ?? "";
  const periodeFilter = searchParams.get("periode") ?? "all";
  const tri = searchParams.get("tri") ?? "date_asc";

  const hasCreatedAt = jobs.some((j) => !!j.created_at);

  useEffect(() => {
    fetchJobs();
    if (user && roles.includes("extra")) fetchMyApplications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, roles]);

  const fetchJobs = async () => {
    const today = new Date().toISOString().split("T")[0];
    const { data } = await sb
      .from("job_postings")
      .select("*")
      .eq("status", "open")
      .gte("event_date", today)
      .order("event_date", { ascending: true });
    setJobs((data as Job[]) || []);
    setLoading(false);
  };

  const fetchMyApplications = async () => {
    const { data } = await sb
      .from("applications")
      .select("job_id")
      .eq("extra_id", user!.id);
    setMyApplications(new Set((data || []).map((a: any) => a.job_id)));
  };

  const handleApply = async (jobId: string) => {
    if (!user) {
      window.location.href = "/auth/login";
      return;
    }
    setApplyingId(jobId);
    const { error } = await sb.from("applications").insert({ job_id: jobId, extra_id: user.id });
    setApplyingId(null);
    if (error) {
      toast({ variant: "destructive", title: "Erreur", description: error.message });
    } else {
      toast({ title: "Candidature envoyée ! 🎉" });
      setMyApplications((prev) => new Set(prev).add(jobId));
    }
  };

  const filteredJobs = useMemo(() => {
    const villeNorm = normalize(villeFilter);
    const payMinNum = payMinFilter ? Number(payMinFilter) : null;
    const weekEnd = endOfWeek();
    const monthEnd = endOfMonth();

    const filtered = jobs.filter((job) => {
      if (roleFilter && job.role !== roleFilter) return false;
      if (villeNorm && !normalize(job.location || "").includes(villeNorm)) return false;
      if (payMinNum !== null && Number(job.pay_rate) < payMinNum) return false;
      if (periodeFilter !== "all") {
        const jobDate = new Date(job.event_date);
        if (periodeFilter === "week" && jobDate > weekEnd) return false;
        if (periodeFilter === "month" && jobDate > monthEnd) return false;
      }
      return true;
    });

    const sorted = [...filtered];
    if (tri === "pay_desc") {
      sorted.sort((a, b) => Number(b.pay_rate) - Number(a.pay_rate));
    } else if (tri === "created_desc" && hasCreatedAt) {
      sorted.sort((a, b) => {
        const ta = a.created_at ? new Date(a.created_at).getTime() : 0;
        const tb = b.created_at ? new Date(b.created_at).getTime() : 0;
        return tb - ta;
      });
    } else {
      sorted.sort((a, b) => new Date(a.event_date).getTime() - new Date(b.event_date).getTime());
    }
    return sorted;
  }, [jobs, roleFilter, villeFilter, payMinFilter, periodeFilter, tri, hasCreatedAt]);

  const displayedJobs =
    tab === "browse" ? filteredJobs : filteredJobs.filter((j) => myApplications.has(j.id));

  const activeChips: { key: string; label: string; onRemove: () => void }[] = [];
  if (roleFilter) activeChips.push({ key: "role", label: `Rôle : ${roleLabels[roleFilter] ?? roleFilter}`, onRemove: () => patch({ role: null }) });
  if (villeFilter) activeChips.push({ key: "ville", label: `Ville : ${villeFilter}`, onRemove: () => patch({ ville: null }) });
  if (payMinFilter) activeChips.push({ key: "pay_min", label: `≥ ${payMinFilter}€/h`, onRemove: () => patch({ pay_min: null }) });
  if (periodeFilter !== "all") activeChips.push({ key: "periode", label: periodeFilter === "week" ? "Cette semaine" : "Ce mois", onRemove: () => patch({ periode: null }) });

  const resetFilters = () => patch({ role: null, ville: null, pay_min: null, periode: null, tri: null });
  const canApply = !!user && roles.includes("extra");

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-20">
        <div className="bg-warm-cream border-b border-border">
          <div ref={heroFade.ref} style={heroFade.style} className="container mx-auto px-6 lg:px-12 py-16 lg:py-24">
            <div className="text-center max-w-2xl mx-auto">
              <div className="inline-flex items-center justify-center w-14 h-14 bg-accent/10 rounded-2xl mb-6">
                <Briefcase size={28} className="text-accent" />
              </div>
              <h1 className="text-4xl lg:text-5xl font-serif font-bold text-foreground tracking-tight leading-tight">
                Missions
                <br />
                <span className="italic font-medium text-accent">pour extras</span>
              </h1>
              <p className="mt-4 text-muted-foreground text-base lg:text-lg max-w-md mx-auto leading-relaxed">
                Des missions près de chez vous, avec des chefs professionnels. Flexibilité et expérience au rendez-vous.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
                <Button
                  variant="outline"
                  className={`rounded-xl border-border transition-colors ${showFilters ? "bg-accent text-accent-foreground border-accent" : "bg-background"}`}
                  onClick={() => setShowFilters(!showFilters)}
                  aria-expanded={showFilters}
                >
                  <SlidersHorizontal size={16} className="mr-2" /> Filtrer les missions
                </Button>
                {roles.includes("chef") && (
                  <Link
                    to="/extras-jobs/post"
                    className="inline-flex items-center justify-center px-6 py-2.5 text-sm font-semibold btn-brand-olive rounded-xl shadow-soft"
                  >
                    Publier une annonce
                  </Link>
                )}
              </div>

              {showFilters && (
                <div className="mt-6 max-w-3xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 animate-fade-in">
                  <Select value={roleFilter || "__all"} onValueChange={(v) => patch({ role: v === "__all" ? null : v })}>
                    <SelectTrigger className="bg-background border-border rounded-xl h-11" aria-label="Filtrer par rôle">
                      <SelectValue placeholder="Rôle" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__all">Tous les rôles</SelectItem>
                      {Object.entries(roleLabels).map(([k, v]) => (
                        <SelectItem key={k} value={k}>{v}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Input
                    value={villeFilter}
                    onChange={(e) => patch({ ville: e.target.value })}
                    placeholder="Ville"
                    className="bg-background border-border rounded-xl h-11"
                    aria-label="Filtrer par ville"
                  />

                  <Input
                    type="number"
                    min={0}
                    value={payMinFilter}
                    onChange={(e) => patch({ pay_min: e.target.value })}
                    placeholder="Rému. min €/h"
                    className="bg-background border-border rounded-xl h-11"
                    aria-label="Rémunération minimum"
                  />

                  <Select value={periodeFilter} onValueChange={(v) => patch({ periode: v })}>
                    <SelectTrigger className="bg-background border-border rounded-xl h-11" aria-label="Filtrer par période">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Toutes les dates</SelectItem>
                      <SelectItem value="week">Cette semaine</SelectItem>
                      <SelectItem value="month">Ce mois</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="container mx-auto px-6 lg:px-12 py-16 lg:py-20">
          <div ref={listFade.ref} style={listFade.style}>
            {roles.includes("extra") && (
              <div className="flex gap-2 mb-8">
                <button
                  onClick={() => setTab("browse")}
                  className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    tab === "browse"
                      ? "bg-accent text-accent-foreground shadow-soft"
                      : "bg-card text-muted-foreground border border-border hover:border-accent/30"
                  }`}
                >
                  Missions disponibles
                </button>
                <button
                  onClick={() => setTab("applied")}
                  className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    tab === "applied"
                      ? "bg-accent text-accent-foreground shadow-soft"
                      : "bg-card text-muted-foreground border border-border hover:border-accent/30"
                  }`}
                >
                  Mes candidatures
                </button>
              </div>
            )}

            {/* Toolbar: count + sort + chips */}
            {!loading && (
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-5">
                <p className="text-sm text-muted-foreground">
                  {displayedJobs.length} mission{displayedJobs.length > 1 ? "s" : ""}
                </p>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">Trier par</span>
                  <Select value={tri} onValueChange={(v) => patch({ tri: v })}>
                    <SelectTrigger className="h-9 w-[190px] rounded-lg bg-background" aria-label="Trier les missions">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="date_asc">Date (proche → loin)</SelectItem>
                      <SelectItem value="pay_desc">Rémunération</SelectItem>
                      {hasCreatedAt && <SelectItem value="created_desc">Publication récente</SelectItem>}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {activeChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 mb-6">
                {activeChips.map((c) => (
                  <button
                    key={c.key}
                    onClick={c.onRemove}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs bg-accent/10 text-accent hover:bg-accent/20 transition-colors"
                    aria-label={`Retirer le filtre ${c.label}`}
                  >
                    {c.label}
                    <X size={12} />
                  </button>
                ))}
                <button
                  onClick={resetFilters}
                  className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-2"
                >
                  Réinitialiser
                </button>
              </div>
            )}

            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => <JobCardSkeleton key={i} />)}
              </div>
            ) : displayedJobs.length === 0 ? (
              <div className="text-center py-24">
                <div className="w-16 h-16 bg-accent/10 rounded-2xl flex items-center justify-center mx-auto mb-5">
                  <Users size={32} className="text-accent" />
                </div>
                <p className="text-xl font-serif font-bold text-foreground">
                  {tab === "browse" ? "Aucune mission ne correspond" : "Aucune candidature"}
                </p>
                <p className="text-sm text-muted-foreground mt-2 max-w-sm mx-auto">
                  {tab === "browse"
                    ? "Essayez d'ajuster ou de réinitialiser vos filtres."
                    : "Parcourez les missions disponibles pour postuler."}
                </p>
                {activeChips.length > 0 && tab === "browse" && (
                  <Button
                    onClick={resetFilters}
                    variant="outline"
                    className="mt-6 rounded-xl"
                  >
                    Réinitialiser les filtres
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {displayedJobs.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    applied={myApplications.has(job.id)}
                    onApply={handleApply}
                    canApply={canApply}
                    applyingId={applyingId}
                  />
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

export default ExtrasJobBoard;
