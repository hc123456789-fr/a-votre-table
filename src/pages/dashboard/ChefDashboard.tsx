import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Calendar, MessageSquare, Briefcase, Euro, Settings, Check, X, Clock, ArrowRight, Users, UtensilsCrossed, LayoutDashboard, UserRound, MapPin, Sparkles, CreditCard, CalendarDays, TrendingUp, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/Navbar";
import ChatPanel from "@/components/ChatPanel";
import ChefMenuManager from "@/components/dashboard/ChefMenuManager";
import ImageUploadButton from "@/components/upload/ImageUploadButton";
import ChefPayoutSetup from "@/components/dashboard/ChefPayoutSetup";
import { SERVICE_TYPES, EVENT_TYPES, DIETARY_OPTIONS, EXTRA_SERVICES } from "@/lib/services";
import GuidedEmptyState from "@/components/dashboard/GuidedEmptyState";
import ProfileProgress, { type ProgressItem } from "@/components/dashboard/ProfileProgress";
import ProfileSection from "@/components/dashboard/ProfileSection";
import SelectableChips from "@/components/dashboard/SelectableChips";


const sb = supabase as any;

const tabs = [
  { key: "overview", label: "Tableau de bord", icon: LayoutDashboard },
  { key: "requests", label: "Demandes", icon: Clock },
  { key: "bookings", label: "Réservations", icon: Calendar },
  { key: "menus", label: "Menus", icon: UtensilsCrossed },
  { key: "jobs", label: "Extras", icon: Briefcase },
  { key: "earnings", label: "Revenus", icon: Euro },
  { key: "profile", label: "Profil", icon: Settings },
  { key: "messages", label: "Messages", icon: MessageSquare },
];

const statusLabels: Record<string, { label: string; color: string }> = {
  pending: { label: "En attente", color: "bg-yellow-100 text-yellow-800" },
  accepted: { label: "Accepté", color: "bg-blue-100 text-blue-800" },
  declined: { label: "Refusé", color: "bg-red-100 text-red-800" },
  paid: { label: "Confirmé", color: "bg-accent/10 text-accent" },
  completed: { label: "Terminé", color: "bg-primary/10 text-primary" },
  cancelled: { label: "Annulé", color: "bg-muted text-muted-foreground" },
};

const ChefDashboard = () => {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const [tab, setTab] = useState("overview");
  const [bookings, setBookings] = useState<any[]>([]);
  const [chefProfile, setChefProfile] = useState<any>(null);
  const [jobPostings, setJobPostings] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [menus, setMenus] = useState<any[]>([]);
  const [paymentReady, setPaymentReady] = useState(false);
  const [loading, setLoading] = useState(true);

  const [editProfile, setEditProfile] = useState({
    tagline: "", specialty: "", location: "", price_from: "", training: "",
    travel_radius_km: 20, cuisine_types: "", service_types: [] as string[],
    event_types: [] as string[], dietary_options: [] as string[], extra_services: [] as string[],
  });
  const [editBio, setEditBio] = useState("");

  useEffect(() => {
    if (user) fetchAll();
  }, [user]);

  const fetchAll = async () => {
    const [bookingRes, chefRes, jobRes, menuRes] = await Promise.all([
      sb.from("bookings").select("*").eq("chef_id", user!.id).order("event_date", { ascending: false }),
      supabase.from("chef_profiles").select("id, user_id, location, tagline, travel_radius_km, years_experience, training, cuisine_types, service_types, event_types, dietary_options, extra_services, verified_at, created_at, updated_at, price_from, specialty").eq("user_id", user!.id).single(),
      sb.from("job_postings").select("*").eq("chef_id", user!.id).order("event_date", { ascending: false }),
      sb.from("menus").select("id, is_published, updated_at").eq("chef_id", user!.id),
    ]);
    setBookings(bookingRes.data || []);
    setJobPostings(jobRes.data || []);
    setMenus(menuRes.data || []);

    // Fetch applications for chef's jobs + enrich with extra info
    const jobIds = (jobRes.data || []).map((j: any) => j.id);
    if (jobIds.length > 0) {
      const { data: appData } = await sb.from("applications").select("*").in("job_id", jobIds).order("created_at", { ascending: false });
      const apps = appData || [];
      const extraIds = [...new Set(apps.map((a: any) => a.extra_id as string))] as string[];
      if (extraIds.length > 0) {
        const [{ data: profs }, { data: extras }] = await Promise.all([
          supabase.from("profiles").select("user_id, full_name, avatar_url").in("user_id", extraIds),
          sb.from("extra_profiles").select("user_id, experience_level, hourly_rate").in("user_id", extraIds),
        ]);
        const pMap = new Map((profs || []).map((p: any) => [p.user_id, p]));
        const eMap = new Map((extras || []).map((e: any) => [e.user_id, e]));
        apps.forEach((a: any) => {
          a._profile = pMap.get(a.extra_id);
          a._extra = eMap.get(a.extra_id);
        });
      }
      setApplications(apps);
    }

    if (chefRes.data) {
      setChefProfile(chefRes.data);
      setEditProfile({
        tagline: chefRes.data.tagline || "",
        specialty: chefRes.data.specialty || "",
        location: chefRes.data.location || "",
        price_from: chefRes.data.price_from?.toString() || "",
        training: chefRes.data.training || "",
        travel_radius_km: chefRes.data.travel_radius_km || 20,
        cuisine_types: (chefRes.data.cuisine_types || []).join(", "),
        service_types: (chefRes.data as any).service_types || [],
        event_types: (chefRes.data as any).event_types || [],
        dietary_options: (chefRes.data as any).dietary_options || [],
        extra_services: (chefRes.data as any).extra_services || [],
      });
    }
    setEditBio(profile?.bio || "");
    setLoading(false);
  };

  const handleBookingAction = async (bookingId: string, action: "accepted" | "declined") => {
    const { data, error } = await supabase.functions.invoke("booking-payment-action", {
      body: { bookingId, action: action === "accepted" ? "accept" : "decline" },
    });
    if (error || data?.error) {
      toast({
        variant: "destructive",
        title: "Action impossible",
        description: data?.error || "Le paiement n'a pas pu être traité. Réessayez.",
      });
      return;
    }
    toast({
      title: action === "accepted" ? "Réservation acceptée !" : "Réservation refusée",
      description: action === "accepted"
        ? "Le paiement du client a été encaissé."
        : "Le paiement du client a été libéré.",
    });
    fetchAll();
  };

  const handleApplicationAction = async (appId: string, status: "accepted" | "declined") => {
    await sb.from("applications").update({ status }).eq("id", appId);
    toast({ title: status === "accepted" ? "Candidature acceptée !" : "Candidature refusée" });
    fetchAll();
  };

  const handleSaveProfile = async () => {
    await Promise.all([
      supabase.from("chef_profiles").update({
        tagline: editProfile.tagline,
        specialty: editProfile.specialty,
        location: editProfile.location,
        price_from: editProfile.price_from ? parseFloat(editProfile.price_from) : null,
        training: editProfile.training,
        travel_radius_km: editProfile.travel_radius_km,
        cuisine_types: editProfile.cuisine_types.split(",").map(s => s.trim()).filter(Boolean),
        service_types: editProfile.service_types,
        event_types: editProfile.event_types,
        dietary_options: editProfile.dietary_options,
        extra_services: editProfile.extra_services,
      }).eq("user_id", user!.id),
      supabase.from("profiles").update({ bio: editBio }).eq("user_id", user!.id),
    ]);
    toast({ title: "Profil mis à jour !" });
  };

  const pendingBookings = bookings.filter(b => b.status === "pending");
  const confirmedBookings = bookings.filter(b => ["accepted", "paid"].includes(b.status));
  const completedBookings = bookings.filter(b => b.status === "completed");
  const pendingApps = applications.filter(a => a.status === "pending");
  const publishedMenus = menus.filter(menu => menu.is_published);
  const draftMenus = menus.filter(menu => !menu.is_published);
  const totalRevenue = completedBookings.reduce((sum, booking) => sum + (Number(booking.chef_payout) || 0), 0);
  const profileItems: ProgressItem[] = [
    { key: "photo", label: "Photo de profil", complete: Boolean(profile?.avatar_url), onClick: () => openProfileSection("personal") },
    { key: "bio", label: "Présentation / Bio", complete: Boolean(editBio.trim()), onClick: () => openProfileSection("presentation") },
    { key: "city", label: "Ville", complete: Boolean(editProfile.location.trim()), onClick: () => openProfileSection("personal") },
    { key: "services", label: "Prestations proposées", complete: editProfile.service_types.length > 0, onClick: () => openProfileSection("activity") },
    { key: "menu", label: "Au moins un menu publié", complete: publishedMenus.length > 0, onClick: () => setTab("menus") },
    { key: "payment", label: "Compte de paiement", complete: paymentReady, onClick: () => setTab("earnings") },
  ];

  function openProfileSection(sectionId: string) {
    setTab("profile");
    window.setTimeout(() => document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth", block: "start" }), 0);
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-20 flex">
        <aside className="hidden lg:block w-64 min-h-screen bg-card border-r border-border p-6 pt-8">
          <div className="mb-8">
            <p className="font-serif font-bold text-foreground text-lg">{profile?.full_name || "Chef"}</p>
            <p className="text-xs text-muted-foreground mt-1">Espace chef</p>
          </div>
          <nav className="space-y-1">
            {tabs.map(t => (
              <button key={t.key} onClick={() => setTab(t.key)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  tab === t.key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"
                }`}>
                <t.icon size={18} /> {t.label}
                {t.key === "requests" && pendingBookings.length > 0 && (
                  <span className="ml-auto bg-accent text-accent-foreground text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">{pendingBookings.length}</span>
                )}
                {t.key === "jobs" && pendingApps.length > 0 && (
                  <span className="ml-auto bg-accent text-accent-foreground text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">{pendingApps.length}</span>
                )}
              </button>
            ))}
          </nav>
        </aside>

        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border flex overflow-x-auto z-40">
          {tabs.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`min-w-[76px] flex-1 flex flex-col items-center gap-1 py-3 text-[11px] font-medium ${tab === t.key ? "text-accent" : "text-muted-foreground"}`}>
              <t.icon size={18} /> {t.label}
            </button>
          ))}
        </div>

        <main className="flex-1 p-6 lg:p-10 pb-24 lg:pb-10">
          {tab === "overview" && (
            <div className="mx-auto max-w-6xl space-y-8">
              <div>
                <p className="text-sm text-muted-foreground">Bonjour {profile?.full_name?.split(" ")[0] || "Chef"}</p>
                <h1 className="mt-1 font-serif text-3xl font-bold text-foreground">Tableau de bord</h1>
                <p className="mt-2 text-sm text-muted-foreground">Retrouvez l’essentiel de votre activité et les prochaines étapes.</p>
              </div>

              <ProfileProgress items={profileItems} compact />

              <section aria-labelledby="activity-title">
                <div className="mb-4 flex items-end justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase text-muted-foreground">Activité</p>
                    <h2 id="activity-title" className="mt-1 font-serif text-xl font-bold text-foreground">Demandes et réservations</h2>
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <button onClick={() => setTab("requests")} className="group rounded-lg border border-border bg-card p-5 text-left shadow-soft transition-colors hover:border-accent/30">
                    <div className="flex items-center justify-between"><Clock size={20} className="text-accent" /><ArrowRight size={16} className="text-muted-foreground transition-transform group-hover:translate-x-1" /></div>
                    <p className="mt-5 font-serif text-3xl font-bold text-foreground">{pendingBookings.length}</p>
                    <p className="mt-1 text-sm text-muted-foreground">Demandes en attente</p>
                  </button>
                  <button onClick={() => setTab("bookings")} className="group rounded-lg border border-border bg-card p-5 text-left shadow-soft transition-colors hover:border-accent/30">
                    <div className="flex items-center justify-between"><Calendar size={20} className="text-accent" /><ArrowRight size={16} className="text-muted-foreground transition-transform group-hover:translate-x-1" /></div>
                    <p className="mt-5 font-serif text-3xl font-bold text-foreground">{confirmedBookings.length}</p>
                    <p className="mt-1 text-sm text-muted-foreground">Réservations confirmées</p>
                  </button>
                </div>
              </section>

              <section aria-labelledby="menus-summary-title">
                <div className="mb-4 flex items-end justify-between">
                  <div><p className="text-xs font-semibold uppercase text-muted-foreground">Offre</p><h2 id="menus-summary-title" className="mt-1 font-serif text-xl font-bold text-foreground">Menus</h2></div>
                  <Button variant="ghost" size="sm" onClick={() => setTab("menus")}>Voir les menus <ArrowRight size={14} className="ml-1.5" /></Button>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-lg border border-border bg-card p-5"><p className="font-serif text-3xl font-bold text-foreground">{publishedMenus.length}</p><p className="mt-1 text-sm text-muted-foreground">Publiés</p></div>
                  <div className="rounded-lg border border-border bg-card p-5"><p className="font-serif text-3xl font-bold text-foreground">{draftMenus.length}</p><p className="mt-1 text-sm text-muted-foreground">Brouillons</p></div>
                </div>
              </section>

              <section aria-labelledby="revenue-summary-title">
                <div className="mb-4"><p className="text-xs font-semibold uppercase text-muted-foreground">Paiements</p><h2 id="revenue-summary-title" className="mt-1 font-serif text-xl font-bold text-foreground">Revenus</h2></div>
                <button onClick={() => setTab("earnings")} className="group flex w-full items-center justify-between rounded-lg border border-border bg-card p-5 text-left shadow-soft transition-colors hover:border-accent/30">
                  <div><p className="font-serif text-3xl font-bold text-foreground">{totalRevenue}€</p><p className="mt-1 text-sm text-muted-foreground">{completedBookings.length} prestation{completedBookings.length > 1 ? "s" : ""} terminée{completedBookings.length > 1 ? "s" : ""}</p></div>
                  <ArrowRight size={18} className="text-muted-foreground transition-transform group-hover:translate-x-1" />
                </button>
              </section>

              <section aria-labelledby="quick-actions-title">
                <h2 id="quick-actions-title" className="font-serif text-xl font-bold text-foreground">Actions rapides</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <Button onClick={() => setTab("menus")} className="btn-brand-olive h-auto justify-start px-5 py-4"><Plus size={17} className="mr-2" />Créer un menu</Button>
                  <Button asChild variant="outline" className="h-auto justify-start px-5 py-4"><Link to="/extras-jobs/post"><Briefcase size={17} className="mr-2" />Publier une mission</Link></Button>
                  <Button variant="outline" onClick={() => setTab("profile")} className="h-auto justify-start px-5 py-4"><UserRound size={17} className="mr-2" />Compléter mon profil</Button>
                </div>
              </section>
            </div>
          )}

          {tab === "requests" && (
            <div className="space-y-6">
              <h1 className="font-serif text-3xl font-bold text-foreground">Demandes de réservation</h1>
              {pendingBookings.length === 0 ? (
                <GuidedEmptyState icon={Clock} title="Aucune demande pour le moment" description="Les nouvelles demandes de réservation apparaîtront ici. Lorsqu’un client réservera votre profil, vous pourrez accepter ou refuser la demande." actionLabel="Compléter mon profil" onAction={() => setTab("profile")} />
              ) : (
                <div className="space-y-4">
                  {pendingBookings.map(b => (
                    <div key={b.id} className="bg-card rounded-xl border border-border p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <p className="font-serif font-bold text-foreground text-lg">
                            {new Date(b.event_date).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {b.guests} invités · {b.occasion || "Dîner"}
                            {b.amount && ` · ${Number(b.amount)}€`}
                          </p>
                          {b.address_text && <p className="text-sm text-muted-foreground mt-1">📍 {b.address_text}</p>}
                        </div>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusLabels.pending.color}`}>
                          {statusLabels.pending.label}
                        </span>
                      </div>
                      {b.client_notes && <p className="text-sm text-muted-foreground mb-4 italic">"{b.client_notes}"</p>}
                      {b.dietary_requirements && <p className="text-sm text-muted-foreground mb-4">⚠️ {b.dietary_requirements}</p>}
                      <div className="flex gap-3">
                        <Button onClick={() => handleBookingAction(b.id, "accepted")} className="bg-accent text-accent-foreground hover:bg-terracotta-dark rounded-lg flex-1">
                          <Check size={16} className="mr-2" /> Accepter
                        </Button>
                        <Button variant="outline" onClick={() => handleBookingAction(b.id, "declined")} className="rounded-lg flex-1">
                          <X size={16} className="mr-2" /> Refuser
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "bookings" && (
            <div className="space-y-6">
              <h1 className="font-serif text-3xl font-bold text-foreground">Réservations confirmées</h1>
              {confirmedBookings.length === 0 ? (
                <GuidedEmptyState icon={Calendar} title="Vos réservations apparaîtront ici" description="Une fois une demande acceptée, vous retrouverez ici toutes les informations de votre prestation." steps={["Publier un menu", "Recevoir une demande", "Confirmer", "Être payé"]} actionLabel="Voir mes menus" onAction={() => setTab("menus")} />
              ) : (
                <div className="space-y-3">
                  {confirmedBookings.map(b => (
                    <div key={b.id} className="bg-card rounded-xl border border-border p-5 flex items-center justify-between">
                      <div>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusLabels[b.status]?.color}`}>{statusLabels[b.status]?.label}</span>
                        <p className="font-serif font-bold text-foreground mt-1">
                          {new Date(b.event_date).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "long" })}
                        </p>
                        <p className="text-sm text-muted-foreground">{b.guests} invités{b.address_text && ` · ${b.address_text}`}</p>
                      </div>
                      {b.amount && <p className="font-semibold text-foreground">{Number(b.amount)}€</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "jobs" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h1 className="font-serif text-3xl font-bold text-foreground">Mes annonces extras</h1>
                <Link to="/extras-jobs/post" className="inline-flex items-center px-5 py-2.5 bg-accent text-accent-foreground rounded-lg text-sm font-semibold hover:bg-terracotta-dark transition-colors">
                  Nouvelle annonce
                </Link>
              </div>

              {/* Pending applications */}
              {pendingApps.length > 0 && (
                <div>
                  <h2 className="font-semibold text-foreground mb-3">Candidatures en attente ({pendingApps.length})</h2>
                  <div className="space-y-3">
                    {pendingApps.map(a => {
                      const job = jobPostings.find(j => j.id === a.job_id);
                      const extraProf = (a as any)._profile;
                      const extraData = (a as any)._extra;
                      return (
                        <div key={a.id} className="bg-card rounded-xl border border-border p-5">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-foreground">
                                {extraProf?.full_name || "Extra"} · <span className="text-muted-foreground font-normal text-sm">{job?.title || "Mission"}</span>
                              </p>
                              {extraData?.experience_level && (
                                <p className="text-xs text-muted-foreground mt-0.5 capitalize">
                                  {extraData.experience_level}{extraData.hourly_rate ? ` · ${Number(extraData.hourly_rate)}€/h souhaité` : ""}
                                </p>
                              )}
                              {a.cover_note && <p className="text-sm text-muted-foreground mt-1 italic">"{a.cover_note}"</p>}
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <Button size="sm" onClick={() => handleApplicationAction(a.id, "accepted")} className="bg-accent text-accent-foreground hover:bg-terracotta-dark rounded-lg">
                              <Check size={14} className="mr-1" /> Accepter
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleApplicationAction(a.id, "declined")} className="rounded-lg">
                              <X size={14} className="mr-1" /> Refuser
                            </Button>
                            {a.status === "accepted" && (
                              <Button
                                size="sm" variant="outline" className="rounded-lg"
                                onClick={async () => {
                                  const { data: cvPath } = await supabase.rpc("get_extra_cv_url", { _extra_user_id: a.extra_id });
                                  if (!cvPath) {
                                    toast({ title: "CV indisponible", description: "Cet extra n'a pas encore ajouté de CV.", variant: "destructive" });
                                    return;
                                  }
                                  const { data } = await supabase.storage.from("extra-cvs").createSignedUrl(cvPath as string, 600);
                                  if (data?.signedUrl) window.open(data.signedUrl, "_blank");
                                  else toast({ title: "CV inaccessible", variant: "destructive" });
                                }}
                              >
                                Voir le CV
                              </Button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Job listings */}
              {jobPostings.length === 0 ? (
                <GuidedEmptyState icon={Briefcase} title="Trouvez votre prochaine équipe" description="Publiez une mission pour recevoir les candidatures d’extras disponibles et qualifiés." actionLabel="Publier une mission" onAction={() => { window.location.href = "/extras-jobs/post"; }} />
              ) : (
                <div className="space-y-3">
                  {jobPostings.map(j => {
                    const jobApps = applications.filter(a => a.job_id === j.id);
                    return (
                      <div key={j.id} className="bg-card rounded-xl border border-border p-5">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-serif font-bold text-foreground">{j.title}</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(j.event_date).toLocaleDateString("fr-FR")} · {j.location} · {j.role}
                            </p>
                            <p className="text-sm text-muted-foreground mt-1">
                              <Users size={12} className="inline mr-1" />{j.filled_spots}/{j.spots} postes pourvus · {jobApps.length} candidature(s)
                            </p>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${j.status === "open" ? "bg-accent/10 text-accent" : "bg-muted text-muted-foreground"}`}>
                            {j.status === "open" ? "Ouvert" : j.status === "filled" ? "Pourvu" : j.status}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tab === "earnings" && (
            <div className="space-y-6">
              <h1 className="font-serif text-3xl font-bold text-foreground">Revenus</h1>
              <ChefPayoutSetup onReadyChange={setPaymentReady} />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                <div className="bg-card rounded-xl border border-border p-6 text-center">
                  <p className="text-3xl font-bold text-accent">{completedBookings.length}</p>
                  <p className="text-sm text-muted-foreground mt-1">Prestations terminées</p>
                </div>
                <div className="bg-card rounded-xl border border-border p-6 text-center">
                  <p className="text-3xl font-bold text-foreground">
                    {completedBookings.reduce((s, b) => s + (Number(b.chef_payout) || 0), 0)}€
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">Revenus totaux</p>
                </div>
                <div className="bg-card rounded-xl border border-border p-6 text-center">
                  <p className="text-3xl font-bold text-foreground">{confirmedBookings.length}</p>
                  <p className="text-sm text-muted-foreground mt-1">À venir</p>
                </div>
              </div>
              {completedBookings.length === 0 && (
                <GuidedEmptyState icon={TrendingUp} title="Vos premiers revenus commencent par un menu" description="Vos paiements apparaîtront ici une fois vos premières prestations terminées. Publiez votre premier menu afin de commencer à recevoir des réservations." actionLabel="Créer un menu" onAction={() => setTab("menus")} />
              )}
            </div>
          )}

          {tab === "profile" && (
            <div className="mx-auto max-w-4xl space-y-6">
              <div>
                <h1 className="font-serif text-3xl font-bold text-foreground">Mon profil chef</h1>
                <p className="mt-2 text-sm text-muted-foreground">Présentez votre univers et donnez aux clients toutes les raisons de vous choisir.</p>
              </div>
              <ProfileProgress items={profileItems} />

              <ProfileSection id="personal" title="Informations personnelles" description="Les informations essentielles visibles en premier par vos futurs clients.">
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-full overflow-hidden bg-muted shrink-0">
                    {profile?.avatar_url ? (
                      <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center font-serif text-2xl text-muted-foreground">
                        {profile?.full_name?.charAt(0) || "?"}
                      </div>
                    )}
                  </div>
                  <div className="space-y-1">
                    <Label>Photo de profil</Label>
                    <p className="text-xs text-muted-foreground">JPG, PNG ou WEBP · max 5 Mo</p>
                    <ImageUploadButton
                      bucket="menu-photos" prefix="avatar" withPreview
                      label={profile?.avatar_url ? "Changer la photo" : "Ajouter une photo"}
                      onUploaded={async ({ publicUrl }) => {
                        if (!publicUrl) return;
                        await supabase.from("profiles").update({ avatar_url: publicUrl }).eq("user_id", user!.id);
                        window.location.reload();
                      }}
                    />
                  </div>
                </div>
                <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="space-y-2 sm:col-span-2"><Label>Phrase d’accroche</Label><Input value={editProfile.tagline} onChange={e => setEditProfile(p => ({ ...p, tagline: e.target.value }))} placeholder="Une cuisine sincère, pensée pour vos moments précieux" /><p className="text-xs text-muted-foreground">Une phrase courte qui résume votre univers culinaire.</p></div>
                  <div className="space-y-2"><Label>Ville</Label><Input value={editProfile.location} onChange={e => setEditProfile(p => ({ ...p, location: e.target.value }))} /><p className="text-xs text-muted-foreground">Votre point de départ habituel.</p></div>
                  <div className="space-y-2 sm:col-span-2"><Label>Présentez-vous</Label><Textarea value={editBio} onChange={e => setEditBio(e.target.value)} placeholder="Parlez de votre cuisine, de votre parcours et de ce qui vous différencie." rows={5} /><p className="text-xs text-muted-foreground">Parlez de votre cuisine, de votre parcours et de ce qui vous différencie.</p></div>
                </div>
              </ProfileSection>

              <ProfileSection id="activity" title="Votre activité" description="Cadrez vos prestations et votre zone d’intervention.">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="space-y-2"><Label>Spécialité</Label><Input value={editProfile.specialty} onChange={e => setEditProfile(p => ({ ...p, specialty: e.target.value }))} /><p className="text-xs text-muted-foreground">Le savoir-faire que vous souhaitez mettre en avant.</p></div>
                  <div className="space-y-2"><Label>Prix à partir de (€/pers.)</Label><Input type="number" value={editProfile.price_from} onChange={e => setEditProfile(p => ({ ...p, price_from: e.target.value }))} /><p className="text-xs text-muted-foreground">Un repère tarifaire pour aider les clients à se projeter.</p></div>
                  <div className="space-y-2"><Label>Rayon de déplacement (km)</Label><Input type="number" value={editProfile.travel_radius_km} onChange={e => setEditProfile(p => ({ ...p, travel_radius_km: parseInt(e.target.value) }))} /><p className="text-xs text-muted-foreground">La distance maximale autour de votre ville.</p></div>
                </div>
                <div className="space-y-2">
                  <Label>Prestations proposées</Label>
                  <SelectableChips options={SERVICE_TYPES} values={editProfile.service_types} onChange={values => setEditProfile(current => ({ ...current, service_types: values }))} />
                  <p className="text-xs text-muted-foreground">Ces prestations déterminent votre visibilité dans la recherche de la page d'accueil.</p>
                </div>
              </ProfileSection>

              <ProfileSection id="specialties" title="Vos spécialités" description="Aidez les clients à trouver une expérience parfaitement adaptée à leurs besoins.">
                {([
                  { key: "event_types" as const, label: "Types d'événement", options: EVENT_TYPES, hint: "Les occasions pour lesquelles vous intervenez." },
                  { key: "dietary_options" as const, label: "Régimes alimentaires pris en charge", options: DIETARY_OPTIONS, hint: "Les régimes que vous savez respecter." },
                  { key: "extra_services" as const, label: "Services complémentaires", options: EXTRA_SERVICES, hint: "Ce que vous pouvez proposer en plus de la cuisine." },
                ]).map(group => (
                  <div key={group.key} className="space-y-2">
                    <Label>{group.label}</Label>
                    <SelectableChips options={group.options} values={editProfile[group.key]} onChange={values => setEditProfile(current => ({ ...current, [group.key]: values }))} />
                    <p className="text-xs text-muted-foreground">{group.hint}</p>
                  </div>
                ))}
                <div className="space-y-2"><Label>Types de cuisine</Label><Input value={editProfile.cuisine_types} onChange={e => setEditProfile(p => ({ ...p, cuisine_types: e.target.value }))} placeholder="Française, Italienne, Fusion..." /><p className="text-xs text-muted-foreground">Séparez chaque type de cuisine par une virgule.</p></div>
              </ProfileSection>

              <ProfileSection id="presentation" title="Présentation" description="Votre parcours donne de la profondeur et de la crédibilité à votre profil.">
                <div className="space-y-2"><Label>Votre parcours</Label><Textarea value={editProfile.training} onChange={e => setEditProfile(p => ({ ...p, training: e.target.value }))} rows={5} /><p className="text-xs text-muted-foreground">Restaurants, écoles, hôtels, expériences…</p></div>
                {chefProfile?.years_experience != null && <div className="mt-5 rounded-lg bg-muted/40 p-4"><p className="text-xs font-medium text-muted-foreground">Expérience</p><p className="mt-1 font-semibold text-foreground">{chefProfile.years_experience} ans d’expérience</p></div>}
              </ProfileSection>

              <ProfileSection id="availability" title="Disponibilités" description="Cet espace accueillera prochainement la gestion détaillée de votre agenda.">
                <div className="flex items-start gap-4 rounded-lg border border-dashed border-border bg-muted/20 p-5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-card text-accent"><CalendarDays size={19} /></div>
                  <div><div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold text-foreground">Aucune disponibilité renseignée</h3><span className="rounded-full bg-muted px-2 py-1 text-[11px] font-medium text-muted-foreground">À compléter</span></div><p className="mt-1 text-sm leading-6 text-muted-foreground">La gestion de votre calendrier sera disponible dans une prochaine évolution.</p></div>
                </div>
              </ProfileSection>

              <div className="sticky bottom-20 z-20 flex justify-end border-t border-border bg-background/95 py-4 backdrop-blur lg:bottom-0">
                <Button onClick={handleSaveProfile} className="btn-brand-olive px-7">Enregistrer mon profil</Button>
              </div>
            </div>
          )}

          {tab === "menus" && <ChefMenuManager />}

          {tab === "messages" && <ChatPanel />}
        </main>
      </div>
    </div>
  );
};

export default ChefDashboard;
