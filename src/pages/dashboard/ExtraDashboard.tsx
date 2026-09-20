import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Briefcase, Euro, Settings, MessageSquare, Clock, ArrowRight, Trash2, FileText, X, Image as ImageIcon } from "lucide-react";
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

const sb = supabase as any;

const tabs = [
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
  const [tab, setTab] = useState("jobs");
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

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-20 flex">
        <aside className="hidden lg:block w-64 min-h-screen bg-card border-r border-border p-6 pt-8">
          <div className="mb-8">
            <p className="font-serif font-bold text-foreground text-lg">{profile?.full_name || "Extra"}</p>
            <p className="text-xs text-muted-foreground mt-1">Espace extra</p>
          </div>
          <nav className="space-y-1">
            {tabs.map(t => (
              <button key={t.key} onClick={() => setTab(t.key)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  tab === t.key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"
                }`}>
                <t.icon size={18} /> {t.label}
              </button>
            ))}
          </nav>
        </aside>

        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border flex z-40">
          {tabs.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`flex-1 flex flex-col items-center gap-1 py-3 text-xs font-medium ${tab === t.key ? "text-accent" : "text-muted-foreground"}`}>
              <t.icon size={18} /> {t.label}
            </button>
          ))}
        </div>

        <main className="flex-1 p-6 lg:p-10 pb-24 lg:pb-10">
          {tab === "jobs" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h1 className="font-serif text-3xl font-bold text-foreground">Missions disponibles</h1>
                <Link to="/extras-jobs" className="text-accent font-semibold text-sm flex items-center gap-1">
                  Voir tout <ArrowRight size={14} />
                </Link>
              </div>
              {availableJobs.length === 0 ? (
                <div className="bg-card rounded-xl border border-border p-12 text-center">
                  <Briefcase size={40} className="mx-auto text-muted-foreground/30 mb-4" />
                  <p className="text-muted-foreground">Aucune mission disponible pour le moment.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {availableJobs.map(j => (
                    <div key={j.id} className="bg-card rounded-xl border border-border p-5">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-serif font-bold text-foreground">{j.title}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(j.event_date).toLocaleDateString("fr-FR")} · {j.duration_hours}h · {j.location}
                          </p>
                          <p className="text-sm font-semibold text-accent mt-1">{Number(j.pay_rate)}€/h</p>
                        </div>
                        {appliedJobIds.has(j.id) ? (
                          <span className="px-3 py-1.5 bg-muted text-muted-foreground rounded-lg text-xs font-semibold">Postulé</span>
                        ) : (
                          <Button size="sm" onClick={() => handleApply(j.id)} className="bg-accent text-accent-foreground hover:bg-terracotta-dark rounded-lg">Postuler</Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "applications" && (
            <div className="space-y-6">
              <h1 className="font-serif text-3xl font-bold text-foreground">Mes candidatures</h1>
              {applications.length === 0 ? (
                <div className="bg-card rounded-xl border border-border p-12 text-center">
                  <p className="text-muted-foreground">Aucune candidature.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {applications.map(a => (
                    <div key={a.id} className="bg-card rounded-xl border border-border p-5">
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
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "earnings" && (
            <div className="space-y-6">
              <h1 className="font-serif text-3xl font-bold text-foreground">Mes revenus</h1>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-card rounded-xl border border-border p-6 text-center">
                  <p className="text-3xl font-bold text-accent">{applications.filter(a => a.status === "accepted").length}</p>
                  <p className="text-sm text-muted-foreground mt-1">Missions acceptées</p>
                </div>
                <div className="bg-card rounded-xl border border-border p-6 text-center">
                  <p className="text-3xl font-bold text-foreground">{applications.length}</p>
                  <p className="text-sm text-muted-foreground mt-1">Candidatures totales</p>
                </div>
                <div className="bg-card rounded-xl border border-border p-6 text-center">
                  <p className="text-3xl font-bold text-foreground">{applications.filter(a => a.status === "pending").length}</p>
                  <p className="text-sm text-muted-foreground mt-1">En attente</p>
                </div>
              </div>
            </div>
          )}

          {tab === "profile" && (
            <div className="space-y-6 max-w-3xl">
              <h1 className="font-serif text-3xl font-bold text-foreground">Mon profil extra</h1>

              {/* Avatar */}
              <div className="bg-card rounded-xl border border-border p-6">
                <h2 className="font-serif font-bold text-foreground mb-4">Photo de profil</h2>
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
              </div>

              {/* Infos */}
              <div className="bg-card rounded-xl border border-border p-6 space-y-4">
                <h2 className="font-serif font-bold text-foreground">Informations</h2>
                <div className="space-y-2"><Label>Compétences (séparées par des virgules)</Label>
                  <Input value={editForm.skills} onChange={e => setEditForm(p => ({ ...p, skills: e.target.value }))} placeholder="Service, Cuisine, Plonge..." /></div>
                <div className="space-y-2"><Label>Niveau d'expérience</Label>
                  <select value={editForm.experience_level} onChange={e => setEditForm(p => ({ ...p, experience_level: e.target.value }))} className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm">
                    <option value="beginner">Débutant</option>
                    <option value="intermediate">Intermédiaire</option>
                    <option value="professional">Professionnel</option>
                  </select>
                </div>
                <div className="space-y-2"><Label>Taux horaire souhaité (€/h)</Label>
                  <Input type="number" value={editForm.hourly_rate} onChange={e => setEditForm(p => ({ ...p, hourly_rate: e.target.value }))} /></div>
                <div className="space-y-2"><Label>Bio</Label>
                  <Textarea value={editBio} onChange={e => setEditBio(e.target.value)} placeholder="Parlez de vous..." rows={4} /></div>
                <Button onClick={handleSaveProfile} className="bg-accent text-accent-foreground hover:bg-terracotta-dark rounded-lg">Enregistrer</Button>
              </div>

              {/* CV */}
              <div className="bg-card rounded-xl border border-border p-6 space-y-3">
                <div className="flex items-center justify-between">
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

              {/* Gallery */}
              <div className="bg-card rounded-xl border border-border p-6 space-y-4">
                <div className="flex items-center justify-between">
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
            </div>
          )}

          {tab === "messages" && <ChatPanel />}
        </main>
      </div>
    </div>
  );
};

export default ExtraDashboard;
