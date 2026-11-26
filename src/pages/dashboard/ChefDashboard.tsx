import DashboardNav from "@/components/dashboard/DashboardNav";
import { toLegacyMap, bookingStatus } from "@/lib/statusStyles";
import { safeStripeEnvironment, isVisibleToChef } from "@/lib/stripe";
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
import QuickActions from "@/components/dashboard/QuickActions";
import ChefAvailabilityManager from "@/components/dashboard/ChefAvailabilityManager";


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

const statusLabels = toLegacyMap(bookingStatus);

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
  const [availabilityCount, setAvailabilityCount] = useState(0);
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

  // The profile arrives from the auth context, sometimes after the first fetch.
  useEffect(() => {
    setEditBio(profile?.bio || "");
  }, [profile?.bio]);

  useEffect(() => {
    if (!user) return;
    supabase.functions.invoke("stripe-connect", { body: { action: "status", environment: safeStripeEnvironment() } })
      .then(({ data }) => setPaymentReady(Boolean(data?.payoutsEnabled && data?.chargesEnabled)));
    supabase.from("chef_availability").select("id", { count: "exact", head: true })
      .eq("chef_id", user.id).eq("available", true).gte("date", new Date().toISOString().slice(0, 10))
      .then(({ count }) => setAvailabilityCount(count || 0));
  }, [user]);

  const fetchAll = async () => {
    const [bookingRes, chefRes, jobRes, menuRes] = await Promise.all([
      sb.from("bookings").select("*").eq("chef_id", user!.id).order("event_date", { ascending: false }),
      supabase.from("chef_profiles").select("id, user_id, location, tagline, travel_radius_km, years_experience, training, cuisine_types, service_types, event_types, dietary_options, extra_services, verified_at, created_at, updated_at, price_from, specialty").eq("user_id", user!.id).single(),
      sb.from("job_postings").select("*").eq("chef_id", user!.id).order("event_date", { ascending: false }),
      sb.from("menus").select("id, is_published, updated_at").eq("chef_id", user!.id),
    ]);
    setBookings((bookingRes.data || []).filter(isVisibleToChef));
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
    setLoading(false);
  };

  const handleBookingAction = async (bookingId: string, action: "accepted" | "declined") => {
    const { data, error } = await supabase.functions.invoke("booking-payment-action", {
      body: { bookingId, action: action === "accepted" ? "accept" : "decline", environment: safeStripeEnvironment() },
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
    const results = await Promise.all([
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
    if (results.some(r => r.error)) {
      toast({ variant: "destructive", title: "Enregistrement impossible", description: "Certaines informations n'ont pas été enregistrées. Réessayez." });
      return;
    }
    toast({ title: "Profil mis à jour !", description: "Vos informations sont enregistrées." });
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
    { key: "tagline", label: "Phrase d’accroche", complete: Boolean(editProfile.tagline.trim() || editProfile.specialty.trim()), onClick: () => openProfileSection("personal") },
    { key: "bio", label: "Présentez-vous (bio)", complete: Boolean(editBio.trim()), onClick: () => openProfileSection("presentation") },
    { key: "city", label: "Ville", complete: Boolean(editProfile.location.trim()), onClick: () => openProfileSection("personal") },
    { key: "services", label: "Prestations proposées", complete: editProfile.service_types.length > 0, onClick: () => openProfileSection("activity") },
    { key: "menu", label: "Au moins un menu publié", complete: publishedMenus.length > 0, onClick: () => setTab("menus") },
    { key: "availability", label: "Disponibilités", complete: availabilityCount > 0, onClick: () => openProfileSection("availability") },
    { key: "payment", label: "Compte de paiement", complete: paymentReady, onClick: () => setTab("earnings") },
  ];
  const missingItems = profileItems.filter(item => !item.complete);
  const visibilityNotice = missingItems.length > 0 && (
    <div role="status" className="rounded-2xl border border-destructive/30 bg-destructive/5 p-5">
      <p className="font-serif text-lg font-medium text-foreground">Votre profil n’est pas encore visible par les clients</p>
      <p className="mt-1 text-sm text-muted-foreground">
        Tant que toutes les étapes ne sont pas complétées, votre profil n’apparaît ni sur l’accueil ni dans la recherche, et personne ne peut vous réserver.
        Il reste {missingItems.length} étape{missingItems.length > 1 ? "s" : ""} : {missingItems.map(i => i.label.toLowerCase()).join(", ")}.
      </p>
    </div>
  );

  function openProfileSection(sectionId: string) {
    setTab("profile");
    window.setTimeout(() => document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth", block: "start" }), 0);
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-20 flex">
        <DashboardNav name={profile?.full_name || "Chef"} spaceLabel="Espace chef" tabs={tabs} active={tab} onChange={setTab} badge={(k) => (k === "requests" ? pendingBookings.length : k === "jobs" ? pendingApps.length : 0)} />

        <main className="flex-1 min-w-0 p-6 lg:p-10 pb-24 lg:pb-10">
          {tab === "overview" && (
            <div className="mx-auto max-w-6xl space-y-8">
              <div>
                <p className="text-sm text-muted-foreground">Bonjour {profile?.full_name?.split(" ")[0] || "Chef"}</p>
                <h1 className="mt-1 font-serif text-3xl font-medium text-foreground">Tableau de bord</h1>
                <p className="mt-2 text-sm text-muted-foreground">Retrouvez l’essentiel de votre activité et les prochaines étapes.</p>
              </div>

              {visibilityNotice}
              <ProfileProgress items={profileItems} compact />

              <section aria-labelledby="activity-title">
                <div className="mb-4 flex items-end justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase text-muted-foreground">Activité</p>
                    <h2 id="activity-title" className="mt-1 font-serif text-xl font-medium text-foreground">Demandes et réservations</h2>
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <button onClick={() => setTab("requests")} className="group rounded-lg border border-border bg-card p-5 text-left shadow-soft transition-colors hover:border-accent/30">
                    <div className="flex items-center justify-between"><Clock size={20} className="text-accent" /><ArrowRight size={16} className="text-muted-foreground transition-transform group-hover:translate-x-1" /></div>
                    <p className="mt-5 font-serif text-3xl font-medium text-foreground">{pendingBookings.length}</p>
                    <p className="mt-1 text-sm text-muted-foreground">Demandes en attente</p>
                  </button>
                  <button onClick={() => setTab("bookings")} className="group rounded-lg border border-border bg-card p-5 text-left shadow-soft transition-colors hover:border-accent/30">
                    <div className="flex items-center justify-between"><Calendar size={20} className="text-accent" /><ArrowRight size={16} className="text-muted-foreground transition-transform group-hover:translate-x-1" /></div>
                    <p className="mt-5 font-serif text-3xl font-medium text-foreground">{confirmedBookings.length}</p>
                    <p className="mt-1 text-sm text-muted-foreground">Réservations confirmées</p>
                  </button>
                </div>
              </section>

              <section aria-labelledby="menus-summary-title">
                <div className="mb-4 flex items-end justify-between">
                  <div><p className="text-xs font-semibold uppercase text-muted-foreground">Offre</p><h2 id="menus-summary-title" className="mt-1 font-serif text-xl font-medium text-foreground">Menus</h2></div>
                  <Button variant="ghost" size="sm" onClick={() => setTab("menus")}>Voir les menus <ArrowRight size={14} className="ml-1.5" /></Button>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-lg border border-border bg-card p-5"><p className="font-serif text-3xl font-medium text-foreground">{publishedMenus.length}</p><p className="mt-1 text-sm text-muted-foreground">Publiés</p></div>
                  <div className="rounded-lg border border-border bg-card p-5"><p className="font-serif text-3xl font-medium text-foreground">{draftMenus.length}</p><p className="mt-1 text-sm text-muted-foreground">Brouillons</p></div>
                </div>
              </section>

              <section aria-labelledby="revenue-summary-title">
                <div className="mb-4"><p className="text-xs font-semibold uppercase text-muted-foreground">Paiements</p><h2 id="revenue-summary-title" className="mt-1 font-serif text-xl font-medium text-foreground">Revenus</h2></div>
                <button onClick={() => setTab("earnings")} className="group flex w-full items-center justify-between rounded-lg border border-border bg-card p-5 text-left shadow-soft transition-colors hover:border-accent/30">
                  <div><p className="font-serif text-3xl font-medium text-foreground">{totalRevenue}€</p><p className="mt-1 text-sm text-muted-foreground">{completedBookings.length} prestation{completedBookings.length > 1 ? "s" : ""} terminée{completedBookings.length > 1 ? "s" : ""}</p></div>
                  <ArrowRight size={18} className="text-muted-foreground transition-transform group-hover:translate-x-1" />
                </button>
              </section>

              <QuickActions actions={[
                { label: "Créer un menu", description: "Ajoutez une nouvelle proposition à votre offre.", icon: Plus, onClick: () => setTab("menus") },
                { label: "Publier une mission", description: "Trouvez un extra pour votre prochaine prestation.", icon: Briefcase, onClick: () => window.location.assign("/extras-jobs/post") },
                { label: "Compléter mon profil", description: "Présentez votre activité et vos spécialités.", icon: UserRound, onClick: () => setTab("profile") },
              ]} />
            </div>
          )}

          {tab === "requests" && (
            <div className="space-y-6">
              <h1 className="font-serif text-3xl font-medium text-foreground">Demandes de réservation</h1>
              {pendingBookings.length === 0 ? (
                <GuidedEmptyState icon={Clock} title="Aucune demande pour le moment" description="Les nouvelles demandes de réservation apparaîtront ici. Lorsqu’un client réservera votre profil, vous pourrez accepter ou refuser la demande." actionLabel="Compléter mon profil" onAction={() => setTab("profile")} />
              ) : (
                <div className="space-y-4">
                  {pendingBookings.map(b => (
                    <div key={b.id} className="bg-card rounded-2xl border border-border/70 shadow-soft p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <p className="font-serif font-medium text-foreground text-lg">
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
              <h1 className="font-serif text-3xl font-medium text-foreground">Réservations confirmées</h1>
              {confirmedBookings.length === 0 ? (
                <GuidedEmptyState icon={Calendar} title="Vos réservations apparaîtront ici" description="Une fois une demande acceptée, vous retrouverez ici toutes les informations de votre prestation." steps={["Publier un menu", "Recevoir une demande", "Confirmer", "Être payé"]} actionLabel="Voir mes menus" onAction={() => setTab("menus")} />
              ) : (
                <div className="space-y-3">
                  {confirmedBookings.map(b => (
                    <div key={b.id} className="bg-card rounded-2xl border border-border/70 shadow-soft p-5 flex items-center justify-between">
                      <div>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusLabels[b.status]?.color}`}>{statusLabels[b.status]?.label}</span>
                        <p className="font-serif font-medium text-foreground mt-1">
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
                <h1 className="font-serif text-3xl font-medium text-foreground">Mes annonces extras</h1>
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
                        <div key={a.id} className="bg-card rounded-2xl border border-border/70 shadow-soft p-5">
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
                      <div key={j.id} className="bg-card rounded-2xl border border-border/70 shadow-soft p-5">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-serif font-medium text-foreground">{j.title}</p>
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
              <h1 className="font-serif text-3xl font-medium text-foreground">Revenus</h1>
              <ChefPayoutSetup onReadyChange={setPaymentReady} />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                <div className="bg-card rounded-2xl border border-border/70 shadow-soft p-6 text-center">
                  <p className="text-3xl font-bold text-accent">{completedBookings.length}</p>
                  <p className="text-sm text-muted-foreground mt-1">Prestations terminées</p>
                </div>
                <div className="bg-card rounded-2xl border border-border/70 shadow-soft p-6 text-center">
                  <p className="text-3xl font-bold text-foreground">
                    {completedBookings.reduce((s, b) => s + (Number(b.chef_payout) || 0), 0)}€
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">Revenus totaux</p>
                </div>
                <div className="bg-card rounded-2xl border border-border/70 shadow-soft p-6 text-center">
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
                <h1 className="font-serif text-3xl font-medium text-foreground">Mon profil chef</h1>
                <p className="mt-2 text-sm text-muted-foreground">Présentez votre univers et donnez aux clients toutes les raisons de vous choisir.</p>
              </div>
              {visibilityNotice}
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
                  <div className="space-y-2 mb-5"><Label>Présentez-vous (bio) *</Label><Textarea value={editBio} onChange={e => setEditBio(e.target.value)} placeholder="Parlez de votre cuisine, de votre parcours et de ce qui vous différencie." rows={5} /><p className="text-xs text-muted-foreground">Parlez de votre cuisine, de votre parcours et de ce qui vous différencie.</p></div>
                <div className="space-y-2"><Label>Votre parcours</Label><Textarea value={editProfile.training} onChange={e => setEditProfile(p => ({ ...p, training: e.target.value }))} rows={5} /><p className="text-xs text-muted-foreground">Restaurants, écoles, hôtels, expériences…</p></div>
                {chefProfile?.years_experience != null && <div className="mt-5 rounded-lg bg-muted/40 p-4"><p className="text-xs font-medium text-muted-foreground">Expérience</p><p className="mt-1 font-semibold text-foreground">{chefProfile.years_experience} ans d’expérience</p></div>}
              </ProfileSection>

              <ProfileSection id="availability" title="Disponibilités" description="Indiquez les dates où vous pouvez recevoir des réservations.">
                {user && <ChefAvailabilityManager chefId={user.id} onCountChange={setAvailabilityCount} />}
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
