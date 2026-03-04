import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
const sb = supabase as any;
import { useAuth } from "@/contexts/AuthContext";
import { MapPin, Clock, Calendar, Euro, Briefcase, ArrowRight, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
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
      toast({ title: "Candidature envoyée !" });
      setMyApplications(prev => new Set(prev).add(jobId));
    }
  };

  const filteredJobs = jobs.filter(job => {
    if (roleFilter && job.role_needed !== roleFilter) return false;
    if (locationFilter && !job.location?.toLowerCase().includes(locationFilter.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-20">
        <div className="bg-primary py-16 lg:py-24">
          <div className="container mx-auto px-6 lg:px-12 text-center">
            <h1 className="text-4xl lg:text-6xl font-serif font-bold text-primary-foreground tracking-tight">
              Missions Extras
            </h1>
            <p className="mt-4 text-primary-foreground/70 text-lg max-w-lg mx-auto">
              Trouvez des missions auprès de chefs professionnels.
            </p>
            <div className="mt-8 flex justify-center gap-3">
              <Button
                variant="outline"
                className={`rounded-lg ${showFilters ? "bg-primary-foreground/20 border-primary-foreground/30" : "bg-primary-foreground/10 border-primary-foreground/20"} text-primary-foreground hover:bg-primary-foreground/20`}
                onClick={() => setShowFilters(!showFilters)}
              >
                <SlidersHorizontal size={16} className="mr-2" /> Filtres
              </Button>
              {roles.includes("chef") && (
                <Link
                  to="/extras-jobs/post"
                  className="inline-flex items-center px-6 py-2.5 text-sm font-semibold bg-accent text-accent-foreground hover:bg-terracotta-dark rounded-lg transition-colors"
                >
                  Publier une annonce
                </Link>
              )}
            </div>
            {showFilters && (
              <div className="mt-4 max-w-xl mx-auto flex gap-3 animate-fade-in">
                <Select value={roleFilter} onValueChange={setRoleFilter}>
                  <SelectTrigger className="bg-background border-0 rounded-lg h-11 text-foreground">
                    <SelectValue placeholder="Rôle" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Tous les rôles</SelectItem>
                    {Object.entries(roleLabels).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {(roleFilter || locationFilter) && (
                  <Button variant="ghost" size="sm" onClick={() => { setRoleFilter(""); setLocationFilter(""); }}
                    className="text-primary-foreground/70">
                    <X size={14} className="mr-1" /> Effacer
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="container mx-auto px-6 lg:px-12 py-16">
          {/* Tabs for extras */}
          {roles.includes("extra") && (
            <div className="flex gap-2 mb-8">
              <button onClick={() => setTab("browse")} className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-colors ${tab === "browse" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                Missions disponibles
              </button>
              <button onClick={() => setTab("applied")} className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-colors ${tab === "applied" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                Mes candidatures
              </button>
            </div>
          )}

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-card rounded-xl p-6 animate-pulse h-32" />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {(tab === "browse" ? filteredJobs : filteredJobs.filter(j => myApplications.has(j.id))).map(job => (
                <div key={job.id} className="bg-card rounded-xl p-6 border border-border shadow-soft hover:shadow-card transition-all">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="px-3 py-1 bg-accent/10 text-accent rounded-full text-xs font-semibold">
                          {roleLabels[job.role_needed] || job.role_needed}
                        </span>
                        <span className="px-3 py-1 bg-muted text-muted-foreground rounded-full text-xs font-medium">
                          {experienceLabels[job.experience_required] || job.experience_required}
                        </span>
                      </div>
                      <h3 className="font-serif font-bold text-foreground text-lg">
                        {job.event_type || "Mission"} — {roleLabels[job.role_needed]}
                      </h3>
                      <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1"><Calendar size={14} /> {new Date(job.date).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" })}</span>
                        <span className="flex items-center gap-1"><Clock size={14} /> {job.start_time?.slice(0, 5)} · {Number(job.duration_hours)}h</span>
                        <span className="flex items-center gap-1"><MapPin size={14} /> {job.location}</span>
                        <span className="flex items-center gap-1 font-semibold text-foreground"><Euro size={14} /> {Number(job.pay_rate)}€{job.pay_type === "hourly" ? "/h" : " forfait"}</span>
                      </div>
                      {job.description && <p className="text-sm text-muted-foreground mt-3 line-clamp-2">{job.description}</p>}
                    </div>
                    <div className="shrink-0">
                      {myApplications.has(job.id) ? (
                        <span className="inline-flex items-center px-5 py-2.5 text-sm font-medium bg-muted text-muted-foreground rounded-lg">
                          Candidature envoyée
                        </span>
                      ) : (
                        <Button onClick={() => handleApply(job.id)} className="bg-accent text-accent-foreground hover:bg-terracotta-dark rounded-lg">
                          Postuler <ArrowRight size={14} className="ml-1" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              {(tab === "browse" ? filteredJobs : filteredJobs.filter(j => myApplications.has(j.id))).length === 0 && (
                <div className="text-center py-16">
                  <p className="text-xl font-serif text-muted-foreground">
                    {tab === "browse" ? "Aucune mission disponible" : "Aucune candidature"}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ExtrasJobBoard;
