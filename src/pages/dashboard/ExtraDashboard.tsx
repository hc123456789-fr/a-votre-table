import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Briefcase, Euro, Settings, MessageSquare, Clock, Trash2, FileText, X, Image as ImageIcon, LayoutDashboard, UserRound, BadgeCheck, WalletCards, Send, Search, Pencil, CheckCircle2, MapPin, CalendarDays, Timer, Lightbulb } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/Navbar";
import ChatPanel from "@/components/ChatPanel";
import ImageUploadButton from "@/components/upload/ImageUploadButton";
import PdfUploadButton from "@/components/upload/PdfUploadButton";
import SignedImage from "@/components/upload/SignedImage";
import { removeFile } from "@/lib/uploads";
import GuidedEmptyState from "@/components/dashboard/GuidedEmptyState";
import ProfileProgress, { type ProgressItem } from "@/components/dashboard/ProfileProgress";
import ProfileSection from "@/components/dashboard/ProfileSection";
import DashboardStats from "@/components/dashboard/DashboardStats";
import QuickActions from "@/components/dashboard/QuickActions";
import OnboardingTimeline from "@/components/dashboard/OnboardingTimeline";

const sb = supabase as any;

const tabs = [
  { key: "overview", label: "Tableau de bord", icon: LayoutDashboard },
  { key: "jobs", label: "Missions", icon: Briefcase },
  { key: "applications", label: "Candidatures", icon: Clock },
  { key: "earnings", label: "Revenus", icon: Euro },
  { key: "profile", label: "Profil", icon: Settings },
  { key: "messages", label: "Messages", icon: MessageSquare },
];

const appStatusLabels: Record<string, { label: string; color: string }> = {
  pending: { label: "Envoyée", color: "bg-yellow-100 text-yellow-800" },
  shortlisted: { label: "Présélectionné", color: "bg-blue-100 text-blue-800" },
  accepted: { label: "Accepté", color: "bg-accent/10 text-accent" },
  declined: { label: "Refusé", color: "bg-red-100 text-red-800" },
  withdrawn: { label: "Retirée", color: "bg-muted text-muted-foreground" },
};

const ExtraDashboard = () => {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const [tab, setTab] = useState("overview");
  const [applications, setApplications] = useState<any[]>([]);
  const [availableJobs, setAvailableJobs] = useState<any[]>([]);
  const [extraProfile, setExtraProfile] = useState<any>(null);
  const [gallery, setGallery] = useState<any[]>([]);
  const [, setLoading] = useState(true);

  const [editForm, setEditForm] = useState({
    skills: "", experience_level: "beginner", hourly_rate: "",
  });
  const [editBio, setEditBio] = useState("");
  const [captionDraft, setCaptionDraft] = useState<Record<string, string>>({});

  useEffect(() => { if (user) fetchAll(); /* eslint-disable-next-line */ }, [user]);

  const fetchAll = async () => {
    const [appRes, extraRes, jobRes, galleryRes, cvRes] = await Promise.all([
      sb.from("applications").select("*").eq("extra_id", user!.id).order("created_at", { ascending: false }),
      supabase.from("extra_profiles").select("id, user_id, skills, experience_level, hourly_rate, verified_at, created_at, updated_at").eq("user_id", user!.id).single(),
      sb.from("job_postings").select("*").eq("status", "open").order("event_date", { ascending: true }).limit(20),
      sb.from("extra_gallery").select("*").eq("user_id", user!.id).order("position", { ascending: true }),
      supabase.rpc("get_my_extra_cv_url"),
    ]);

    const appData = appRes.data || [];
    if (appData.length > 0) {
      const jobIds = [...new Set(appData.map((a: any) => a.job_id as string))] as string[];
      const { data: jobDetails } = await sb.from("job_postings").select("*").in("id", jobIds);
      const jobMap = new Map((jobDetails || []).map((j: any) => [j.id, j]));
      appData.forEach((a: any) => { a._job = jobMap.get(a.job_id); });
    }

    setApplications(appData);
    setAvailableJobs(jobRes.data || []);
    setGallery(galleryRes.data || []);

    if (extraRes.data) {
      setExtraProfile({ ...extraRes.data, cv_url: (cvRes as any)?.data ?? null });
      setEditForm({
        skills: (extraRes.data.skills || []).join(", "),
        experience_level: extraRes.data.experience_level || "beginner",
        hourly_rate: extraRes.data.hourly_rate?.toString() || "",
      });
    }
    setEditBio(profile?.bio || "");
    setLoading(false);
  };

  const handleApply = async (jobId: string) => {
    const { error } = await sb.from("applications").insert({ job_id: jobId, extra_id: user!.id });
    if (error) {
      toast({ variant: "destructive", title: "Erreur", description: error.message.includes("unique") ? "Vous avez déjà postulé." : error.message });
    } else { toast({ title: "Candidature envoyée !" }); fetchAll(); }
  };

  const handleSaveProfile = async () => {
    await Promise.all([
      supabase.from("extra_profiles").update({
        skills: editForm.skills.split(",").map(s => s.trim()).filter(Boolean),
        experience_level: editForm.experience_level,
        hourly_rate: editForm.hourly_rate ? parseFloat(editForm.hourly_rate) : null,
      }).eq("user_id", user!.id),
      supabase.from("profiles").update({ bio: editBio }).eq("user_id", user!.id),
    ]);
    toast({ title: "Profil mis à jour !" });
  };

  const handleAvatarUploaded = async (path: string) => {
    // For extras: store storage path in profiles.avatar_url (private "avatars" bucket)
    await supabase.from("profiles").update({ avatar_url: path }).eq("user_id", user!.id);
    window.location.reload();
  };

  const handleCvUploaded = async (path: string) => {
    if (extraProfile?.cv_url) {
      await removeFile("extra-cvs", extraProfile.cv_url);
    }
    await supabase.from("extra_profiles").update({ cv_url: path }).eq("user_id", user!.id);
    fetchAll();
  };

  const handleViewCv = async () => {
    if (!extraProfile?.cv_url) return;
    const { data } = await supabase.storage.from("extra-cvs").createSignedUrl(extraProfile.cv_url, 600);
    if (data?.signedUrl) window.open(data.signedUrl, "_blank");
  };

  const handleDeleteCv = async () => {
    if (!extraProfile?.cv_url) return;
    await removeFile("extra-cvs", extraProfile.cv_url);
    await supabase.from("extra_profiles").update({ cv_url: null }).eq("user_id", user!.id);
    fetchAll();
  };

  const handleGalleryUploaded = async (path: string) => {
    const nextPos = gallery.length + 1;
    await sb.from("extra_gallery").insert({
      user_id: user!.id,
      photo_url: path, // storage path (private bucket)
      storage_path: path,
      caption: null,
      position: nextPos,
    });
    fetchAll();
  };

  const handleSaveCaption = async (id: string) => {
    const cap = captionDraft[id] ?? "";
    await sb.from("extra_gallery").update({ caption: cap.trim() || null }).eq("id", id);
    toast({ title: "Légende enregistrée" });
    fetchAll();
  };

  const handleDeletePhoto = async (item: any) => {
    if (item.storage_path) await removeFile("extra-gallery", item.storage_path);
    await sb.from("extra_gallery").delete().eq("id", item.id);
    fetchAll();
  };

  const appliedJobIds = new Set(applications.map(a => a.job_id));
  const acceptedApplications = applications.filter(a => a.status === "accepted");
  const completedMissions = acceptedApplications.filter(a => a._job?.status === "completed");

  const openProfileSection = (sectionId: string) => {
    setTab("profile");
    window.setTimeout(() => document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
  };

  const profileItems: ProgressItem[] = [
    { key: "photo", label: "Photo", complete: Boolean(profile?.avatar_url), onClick: () => openProfileSection("extra-personal") },
    { key: "bio", label: "Bio", complete: Boolean(editBio.trim()), onClick: () => openProfileSection("extra-presentation") },
    { key: "skills", label: "Compétences", complete: Boolean(editForm.skills.trim()), onClick: () => openProfileSection("extra-skills") },
    { key: "level", label: "Niveau d’expérience", complete: Boolean(extraProfile?.experience_level), onClick: () => openProfileSection("extra-skills") },
    { key: "rate", label: "Taux horaire", complete: Boolean(extraProfile?.hourly_rate), onClick: () => openProfileSection("extra-professional") },
    { key: "cv", label: "CV", complete: Boolean(extraProfile?.cv_url), onClick: () => openProfileSection("extra-professional") },
  ];

  const firstMissingProfileItem = profileItems.find(item => !item.complete);
  const profileTip = firstMissingProfileItem
    ? `Ajoutez ou complétez « ${firstMissingProfileItem.label} » pour rendre votre profil plus clair auprès des chefs.`
    : "Votre profil est complet. Pensez à garder vos informations et votre portfolio à jour.";

  const tabBadge = (key: string) => {
    if (key === "jobs") return availableJobs.length;
    if (key === "applications") return applications.length;
    return 0;
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-20 flex">
        <aside className="hidden lg:block w-64 min-h-screen bg-card border-r border-border p-6 pt-8">
          <div className="mb-8">
            <p className="font-serif font-bold text-foreground text-lg">{profile?.full_name || "Extra"}</p>
            <p className="text-xs text-muted-foreground mt-1">Espace extra</p>
          </div>
          <nav className="space-y-1" aria-label="Navigation de l’espace extra">
            {tabs.map(t => (
              <Button key={t.key} variant="ghost" onClick={() => setTab(t.key)}
                className={`h-11 w-full justify-start gap-3 rounded-lg px-4 text-sm font-medium ${
                  tab === t.key ? "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}>
                <t.icon size={18} /> <span className="flex-1 text-left">{t.label}</span>
                {tabBadge(t.key) > 0 && <span className={`min-w-5 rounded-full px-1.5 py-0.5 text-center text-[10px] ${tab === t.key ? "bg-primary-foreground/15 text-primary-foreground" : "bg-accent/10 text-accent"}`}>{tabBadge(t.key)}</span>}
              </Button>
            ))}
          </nav>
        </aside>

        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border flex overflow-x-auto z-40" aria-label="Navigation mobile de l’espace extra">
          {tabs.map(t => (
            <Button key={t.key} variant="ghost" onClick={() => setTab(t.key)}
              className={`relative h-16 min-w-20 flex-1 flex-col gap-1 rounded-none px-2 py-2 text-[10px] font-medium ${tab === t.key ? "bg-accent/5 text-accent" : "text-muted-foreground"}`}>
              <t.icon size={18} /> <span>{t.label}</span>
              {tabBadge(t.key) > 0 && <span className="absolute right-3 top-1.5 min-w-4 rounded-full bg-accent px-1 text-[9px] text-accent-foreground">{tabBadge(t.key)}</span>}
            </Button>
          ))}
        </div>

        <main className="flex-1 p-6 lg:p-10 pb-24 lg:pb-10">
          {tab === "overview" && (
            <div className="mx-auto max-w-6xl space-y-9">
              <div>
                <p className="text-sm font-medium text-accent">Bonjour {profile?.full_name?.split(" ")[0] || ""}</p>
                <h1 className="mt-1 font-serif text-3xl font-bold text-foreground">Tableau de bord</h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Retrouvez l’essentiel de votre activité et les prochaines étapes pour décrocher une mission.</p>
              </div>

              <ProfileProgress items={profileItems} />

              <div className="flex gap-4 rounded-lg border border-accent/20 bg-accent/5 p-5">
                <Lightbulb className="mt-0.5 shrink-0 text-accent" size={20} aria-hidden="true" />
                <div>
                  <h2 className="font-semibold text-foreground">Conseil pour améliorer votre profil</h2>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">{profileTip}</p>
                  {firstMissingProfileItem?.onClick && <Button variant="link" onClick={firstMissingProfileItem.onClick} className="mt-1 h-auto p-0 text-accent">Compléter maintenant</Button>}
                </div>
              </div>

              <DashboardStats stats={[
                { label: "Missions disponibles", value: availableJobs.length, icon: Briefcase },
                { label: "Candidatures envoyées", value: applications.length, icon: Send },
                { label: "Missions acceptées", value: acceptedApplications.length, icon: BadgeCheck },
                { label: "Revenus", icon: WalletCards, unavailable: true },
                { label: "Missions terminées", value: completedMissions.length, icon: CheckCircle2 },
              ]} />

              <QuickActions actions={[
                { label: "Trouver une mission", description: "Consultez les nouvelles opportunités.", icon: Search, onClick: () => setTab("jobs") },
                { label: "Compléter mon profil", description: "Présentez votre expérience aux chefs.", icon: UserRound, onClick: () => setTab("profile") },
                { label: "Modifier mon taux horaire", description: "Gardez votre tarif à jour.", icon: Pencil, onClick: () => openProfileSection("extra-professional") },
              ]} />

              <OnboardingTimeline steps={[
                { label: "Compléter son profil", icon: UserRound },
                { label: "Postuler", icon: Send },
                { label: "Être sélectionné", icon: BadgeCheck },
                { label: "Effectuer la mission", icon: Briefcase },
                { label: "Recevoir son paiement", icon: WalletCards },
              ]} />
            </div>
          )}

          {tab === "jobs" && (
            <div className="mx-auto max-w-5xl space-y-6">
              <div className="flex items-center justify-between">
                <h1 className="font-serif text-3xl font-bold text-foreground">Missions disponibles</h1>
              </div>
              {availableJobs.length === 0 ? (
                <GuidedEmptyState icon={Briefcase} title="Aucune mission disponible pour le moment" description="Complétez votre profil pour augmenter vos chances puis consultez régulièrement les nouvelles missions." actionLabel="Voir les missions" onAction={() => window.location.assign("/extras-jobs")} />
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {availableJobs.map(j => (
                    <article key={j.id} className="rounded-lg border border-border bg-card p-5 shadow-soft transition-shadow hover:shadow-card">
                      <div className="flex h-full flex-col">
                        <div className="flex items-start justify-between gap-4">
                          <div><p className="text-xs font-semibold uppercase text-accent">{j.role || "Mission"}</p><h2 className="mt-1 font-serif text-lg font-bold text-foreground">{j.title}</h2></div>
                          <span className="rounded-full bg-accent/10 px-2.5 py-1 text-xs font-semibold text-accent">Ouverte</span>
                        </div>
                        <div className="mt-5 grid grid-cols-2 gap-3 text-sm text-muted-foreground">
                          <span className="flex items-center gap-2"><CalendarDays size={15} />{new Date(j.event_date).toLocaleDateString("fr-FR")}</span>
                          <span className="flex items-center gap-2"><Timer size={15} />{j.duration_hours}h</span>
                          <span className="col-span-2 flex items-center gap-2"><MapPin size={15} />{j.location}</span>
                        </div>
                        <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                          <p className="font-serif text-xl font-bold text-foreground">{Number(j.pay_rate)}€<span className="font-sans text-xs font-normal text-muted-foreground"> / heure</span></p>
                        {appliedJobIds.has(j.id) ? (
                          <span className="rounded-lg bg-muted px-3 py-1.5 text-xs font-semibold text-muted-foreground">Postulé</span>
                        ) : (
                          <Button size="sm" onClick={() => handleApply(j.id)} className="btn-brand-olive rounded-lg">Postuler</Button>
                        )}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "applications" && (
            <div className="mx-auto max-w-5xl space-y-6">
              <h1 className="font-serif text-3xl font-bold text-foreground">Mes candidatures</h1>
              {applications.length === 0 ? (
                <GuidedEmptyState icon={Clock} title="Aucune candidature pour le moment" description="Trouvez une mission adaptée à votre expérience et suivez ensuite sa réponse depuis cet espace." actionLabel="Voir les missions" onAction={() => setTab("jobs")} steps={["Trouver une mission", "Envoyer une candidature", "Attendre la réponse", "Mission acceptée"]} />
              ) : (
                <div className="space-y-3">
                  {applications.map(a => (
                    <article key={a.id} className="rounded-lg border border-border bg-card p-5 shadow-soft">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${appStatusLabels[a.status]?.color || "bg-muted text-muted-foreground"}`}>
                            {appStatusLabels[a.status]?.label || a.status}
                          </span>
                          <p className="font-serif font-bold text-foreground mt-1">{a._job?.title || "Mission"}</p>
                          <p className="text-sm text-muted-foreground">
                            {a._job?.event_date ? new Date(a._job.event_date).toLocaleDateString("fr-FR") : ""} · {a._job?.location}
                          </p>
                        </div>
                        <p className="font-semibold text-foreground">{Number(a._job?.pay_rate || 0)}€/h</p>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "earnings" && (
            <div className="mx-auto max-w-5xl space-y-6">
              <h1 className="font-serif text-3xl font-bold text-foreground">Mes revenus</h1>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="rounded-lg border border-border bg-card p-6 shadow-soft">
                  <p className="text-3xl font-bold text-accent">{applications.filter(a => a.status === "accepted").length}</p>
                  <p className="text-sm text-muted-foreground mt-1">Missions acceptées</p>
                </div>
                <div className="rounded-lg border border-border bg-card p-6 shadow-soft">
                  <p className="text-3xl font-bold text-foreground">{applications.length}</p>
                  <p className="text-sm text-muted-foreground mt-1">Candidatures totales</p>
                </div>
                <div className="rounded-lg border border-border bg-card p-6 shadow-soft">
                  <p className="text-3xl font-bold text-foreground">{applications.filter(a => a.status === "pending").length}</p>
                  <p className="text-sm text-muted-foreground mt-1">En attente</p>
                </div>
              </div>
              {completedMissions.length === 0 && <GuidedEmptyState icon={Euro} title="Vous n’avez encore effectué aucune mission" description="Vos revenus apparaîtront automatiquement ici après vos premières missions terminées." actionLabel="Voir les missions" onAction={() => setTab("jobs")} />}
            </div>
          )}

          {tab === "profile" && (
            <div className="mx-auto max-w-3xl space-y-6">
              <h1 className="font-serif text-3xl font-bold text-foreground">Mon profil extra</h1>
              <ProfileProgress items={profileItems} />

              <ProfileSection id="extra-personal" title="Informations personnelles" description="Une photo professionnelle aide les chefs à vous identifier rapidement.">
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-full overflow-hidden bg-muted shrink-0">
                    <SignedImage bucket="avatars" path={profile?.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">JPG, PNG ou WEBP · max 5 Mo</p>
                    <ImageUploadButton
                      bucket="avatars" prefix="avatar" withPreview
                      label={profile?.avatar_url ? "Changer la photo" : "Ajouter une photo"}
                      onUploaded={({ path }) => handleAvatarUploaded(path)}
                    />
                  </div>
                </div>
              </ProfileSection>

              <ProfileSection id="extra-presentation" title="Présentation" description="Présentez votre parcours, votre savoir-faire et ce qui vous distingue.">
                <div className="space-y-2"><Label>Bio</Label>
                  <Textarea value={editBio} onChange={e => setEditBio(e.target.value)} placeholder="Parlez de vous..." rows={5} />
                  <p className="text-xs text-muted-foreground">Quelques phrases suffisent pour donner confiance et présenter votre expérience.</p>
                </div>
              </ProfileSection>

              <ProfileSection id="extra-skills" title="Compétences" description="Indiquez les postes et savoir-faire que vous maîtrisez.">
                <div className="space-y-5">
                <div className="space-y-2"><Label>Compétences (séparées par des virgules)</Label>
                  <Input value={editForm.skills} onChange={e => setEditForm(p => ({ ...p, skills: e.target.value }))} placeholder="Service, Cuisine, Plonge..." />
                  <p className="text-xs text-muted-foreground">Séparez chaque compétence par une virgule.</p></div>
                <div className="space-y-2"><Label>Niveau d'expérience</Label>
                  <select value={editForm.experience_level} onChange={e => setEditForm(p => ({ ...p, experience_level: e.target.value }))} className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm">
                    <option value="beginner">Débutant</option>
                    <option value="intermediate">Intermédiaire</option>
                    <option value="professional">Professionnel</option>
                  </select>
                  <p className="text-xs text-muted-foreground">Choisissez le niveau qui reflète le mieux votre expérience actuelle.</p>
                </div>
                </div>
              </ProfileSection>

              <ProfileSection id="extra-professional" title="Informations professionnelles" description="Précisez votre tarif et partagez votre CV avec les chefs autorisés.">
                <div className="space-y-6">
                <div className="space-y-2"><Label>Taux horaire souhaité (€/h)</Label>
                  <Input type="number" value={editForm.hourly_rate} onChange={e => setEditForm(p => ({ ...p, hourly_rate: e.target.value }))} />
                  <p className="text-xs text-muted-foreground">Indiquez le tarif horaire qui correspond à votre expérience.</p></div>

                <div className="space-y-3 border-t border-border pt-5">
                <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="font-serif font-bold text-foreground">Mon CV</h2>
                    <p className="text-xs text-muted-foreground mt-1">PDF uniquement · max 10 Mo · visible uniquement par les chefs</p>
                  </div>
                  <PdfUploadButton
                    bucket="extra-cvs" prefix="cv"
                    label={extraProfile?.cv_url ? "Remplacer le CV" : "Téléverser le CV"}
                    onUploaded={({ path }) => handleCvUploaded(path)}
                  />
                </div>
                {extraProfile?.cv_url && (
                  <div className="flex items-center gap-2 p-3 bg-background rounded-lg">
                    <FileText size={18} className="text-accent shrink-0" />
                    <span className="text-sm text-foreground flex-1 truncate">CV enregistré</span>
                    <Button size="sm" variant="outline" className="rounded-lg" onClick={handleViewCv}>Voir</Button>
                    <Button size="icon" variant="ghost" className="text-destructive" onClick={handleDeleteCv}><Trash2 size={14} /></Button>
                  </div>
                )}
                </div>
                <Button onClick={handleSaveProfile} className="btn-brand-olive rounded-lg">Enregistrer</Button>
                </div>
              </ProfileSection>

              <ProfileSection id="extra-gallery" title="Galerie" description="Ajoutez des photos de vos réalisations, établissements ou événements.">
                <div className="space-y-4">
                <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="font-serif font-bold text-foreground">Galerie photos</h2>
                    <p className="text-xs text-muted-foreground mt-1">Vos plats, vos établissements, vos événements · JPG/PNG/WEBP · max 5 Mo</p>
                  </div>
                  <ImageUploadButton
                    bucket="extra-gallery" prefix="gal" withPreview
                    label="Ajouter une photo"
                    onUploaded={({ path }) => handleGalleryUploaded(path)}
                  />
                </div>
                {gallery.length === 0 ? (
                  <div className="border border-dashed border-border rounded-lg p-8 text-center">
                    <ImageIcon size={32} className="mx-auto text-muted-foreground/30 mb-2" />
                    <p className="text-sm text-muted-foreground">Aucune photo. Ajoutez vos premières réalisations.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {gallery.map(g => (
                      <div key={g.id} className="space-y-2">
                        <div className="relative aspect-square rounded-lg overflow-hidden bg-muted group">
                          <SignedImage bucket="extra-gallery" path={g.storage_path || g.photo_url} alt={g.caption || ""} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => handleDeletePhoto(g)}
                            className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-foreground/70 text-background opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                            aria-label="Supprimer"
                          >
                            <X size={12} />
                          </button>
                        </div>
                        <div className="flex gap-1">
                          <Input
                            value={captionDraft[g.id] ?? g.caption ?? ""}
                            onChange={e => setCaptionDraft(c => ({ ...c, [g.id]: e.target.value }))}
                            placeholder="Légende (optionnel)"
                            className="text-xs h-8"
                          />
                          <Button size="sm" variant="ghost" className="h-8 px-2 text-xs" onClick={() => handleSaveCaption(g.id)}>OK</Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                </div>
              </ProfileSection>
            </div>
          )}

          {tab === "messages" && <ChatPanel emptyDescription="Les conversations avec les chefs apparaîtront ici après votre première candidature." />}
        </main>
      </div>
    </div>
  );
};

export default ExtraDashboard;
