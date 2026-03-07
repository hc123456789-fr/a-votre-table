import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
const sb = supabase as any;
import { useAuth } from "@/contexts/AuthContext";
import { MapPin, Clock, Calendar, Euro, Briefcase, ArrowRight, SlidersHorizontal, X, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useScrollFadeIn } from "@/hooks/useScrollFadeIn";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const roleLabels: Record<string, string> = {
  commis: "Commis", serveur: "Serveur", plongeur: "Plongeur",
  mise_en_place: "Mise en place", barman: "Barman", autre: "Autre"
};

const experienceLabels: Record<string, string> = {
  debutant: "Débutant", intermediaire: "Intermédiaire", professionnel: "Professionnel"
};

const ExtrasJobBoard = () => {
  const { user, roles } = useAuth();
  const { toast } = useToast();
  const [jobs, setJobs] = useState<any[]>([]);
  const [myApplications, setMyApplications] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [tab, setTab] = useState<"browse" | "applied">("browse");
  const heroFade = useScrollFadeIn(0.05);
  const listFade = useScrollFadeIn();

  useEffect(() => {
    fetchJobs();
    if (user && roles.includes("extra")) fetchMyApplications();
  }, [user, roles]);

  const fetchJobs = async () => {
    const { data } = await sb
      .from("job_postings")
      .select("*")
      .eq("status", "open")
      .gte("date", new Date().toISOString().split("T")[0])
      .order("date", { ascending: true });
    setJobs(data || []);
    setLoading(false);
  };

  const fetchMyApplications = async () => {
    const { data } = await sb
      .from("job_applications")
      .select("job_id")
      .eq("extra_id", user!.id);
    setMyApplications(new Set((data || []).map((a: any) => a.job_id)));
  };

  const handleApply = async (jobId: string) => {
    if (!user) { window.location.href = "/auth/login"; return; }
    const { error } = await sb.from("job_applications").insert({
      job_id: jobId,
      extra_id: user.id,
    });
    if (error) {
      toast({ variant: "destructive", title: "Erreur", description: error.message });
    } else {
      toast({ title: "Candidature envoyée ! 🎉" });
      setMyApplications(prev => new Set(prev).add(jobId));
    }
  };

  const filteredJobs = jobs.filter(job => {
    if (roleFilter && job.role_needed !== roleFilter) return false;
    if (locationFilter && !job.location?.toLowerCase().includes(locationFilter.toLowerCase())) return false;
    return true;
  });

  const displayedJobs = tab === "browse" ? filteredJobs : filteredJobs.filter(j => myApplications.has(j.id));
  const hasActiveFilters = roleFilter || locationFilter;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-20">
        {/* Warm hero */}
        <div className="bg-warm-cream border-b border-border">
          <div
            ref={heroFade.ref}
            style={heroFade.style}
            className="container mx-auto px-6 lg:px-12 py-16 lg:py-24"
          >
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

              {/* Actions */}
              <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
                <Button
                  variant="outline"
                  className={`rounded-xl border-border transition-colors ${showFilters ? "bg-accent text-accent-foreground border-accent" : "bg-background"}`}
                  onClick={() => setShowFilters(!showFilters)}
                >
                  <SlidersHorizontal size={16} className="mr-2" /> Filtrer les missions
                </Button>
                {roles.includes("chef") && (
                  <Link
                    to="/extras-jobs/post"
                    className="inline-flex items-center justify-center px-6 py-2.5 text-sm font-semibold bg-accent text-accent-foreground hover:opacity-90 rounded-xl transition-all shadow-soft"
                  >
                    Publier une annonce
                  </Link>
                )}
              </div>

              {/* Filters */}
              {showFilters && (
                <div className="mt-5 max-w-md mx-auto flex flex-col sm:flex-row gap-3 animate-fade-in">
                  <Select value={roleFilter} onValueChange={setRoleFilter}>
                    <SelectTrigger className="bg-background border-border rounded-xl h-11">
                      <SelectValue placeholder="🎯 Rôle" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Tous les rôles</SelectItem>
                      {Object.entries(roleLabels).map(([k, v]) => (
                        <SelectItem key={k} value={k}>{v}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {hasActiveFilters && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => { setRoleFilter(""); setLocationFilter(""); }}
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

        {/* Job listings */}
        <div className="container mx-auto px-6 lg:px-12 py-16 lg:py-20">
          <div ref={listFade.ref} style={listFade.style}>
            {/* Tabs for extras */}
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

            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="bg-card rounded-2xl p-7 animate-pulse shadow-soft h-36" />
                ))}
              </div>
            ) : displayedJobs.length === 0 ? (
              <div className="text-center py-24">
                <div className="w-16 h-16 bg-accent/10 rounded-2xl flex items-center justify-center mx-auto mb-5">
                  <Users size={32} className="text-accent" />
                </div>
                <p className="text-xl font-serif font-bold text-foreground">
                  {tab === "browse" ? "Aucune mission disponible" : "Aucune candidature"}
                </p>
                <p className="text-sm text-muted-foreground mt-2 max-w-sm mx-auto">
                  {tab === "browse"
                    ? "De nouvelles missions sont publiées régulièrement — revenez bientôt !"
                    : "Parcourez les missions disponibles pour postuler."}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {displayedJobs.map(job => (
                  <div
                    key={job.id}
                    className="bg-card rounded-2xl p-6 lg:p-7 border border-border/50 shadow-soft hover:shadow-card transition-all duration-300 group"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                      <div className="flex-1 min-w-0">
                        {/* Badges */}
                        <div className="flex flex-wrap items-center gap-2 mb-3">
                          <span className="px-3 py-1 bg-accent/10 text-accent rounded-full text-xs font-semibold">
                            {roleLabels[job.role_needed] || job.role_needed}
                          </span>
                          <span className="px-3 py-1 bg-muted text-muted-foreground rounded-full text-xs font-medium">
                            {experienceLabels[job.experience_required] || job.experience_required}
                          </span>
                        </div>

                        {/* Title */}
                        <h3 className="font-serif font-bold text-foreground text-lg leading-snug">
                          {job.event_type || "Mission"} — {roleLabels[job.role_needed]}
                        </h3>

                        {/* Meta info */}
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 mt-3 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1.5">
                            <Calendar size={14} className="text-accent/60" />
                            {new Date(job.date).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" })}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Clock size={14} className="text-accent/60" />
                            {job.start_time?.slice(0, 5)} · {Number(job.duration_hours)}h
                          </span>
                          <span className="flex items-center gap-1.5">
                            <MapPin size={14} className="text-accent/60" />
                            {job.location}
                          </span>
                          <span className="flex items-center gap-1.5 font-semibold text-foreground">
                            <Euro size={14} className="text-accent" />
                            {Number(job.pay_rate)}€{job.pay_type === "hourly" ? "/h" : " forfait"}
                          </span>
                        </div>

                        {job.description && (
                          <p className="text-sm text-muted-foreground mt-3 line-clamp-2 leading-relaxed">
                            {job.description}
                          </p>
                        )}
                      </div>

                      {/* Action */}
                      <div className="shrink-0">
                        {myApplications.has(job.id) ? (
                          <span className="inline-flex items-center px-5 py-2.5 text-sm font-medium bg-muted text-muted-foreground rounded-xl">
                            ✓ Candidature envoyée
                          </span>
                        ) : (
                          <Button
                            onClick={() => handleApply(job.id)}
                            className="bg-accent text-accent-foreground hover:opacity-90 rounded-xl shadow-soft px-6"
                          >
                            Postuler <ArrowRight size={14} className="ml-1.5" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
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
