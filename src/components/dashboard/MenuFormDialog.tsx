import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, X, ChevronDown, ChevronUp, Camera, Loader2, Pencil, Eye, Image as ImageIcon, ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { compressImage, uploadFile } from "@/lib/uploads";

const sb = supabase as any;
const BUCKET = "menu-photos";

const MAX_MENU_IMAGE_BYTES = 15 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
const MAX_PHOTOS_PER_ITEM = 10;

const CATEGORIES = [
  { key: "amuse_bouche", label: "Amuse-bouches" },
  { key: "entree", label: "Entrées" },
  { key: "plat", label: "Plats" },
  { key: "fromage", label: "Fromages" },
  { key: "dessert", label: "Desserts" },
] as const;

const STEPS = ["Informations", "Photo", "Composition", "Publication"] as const;

type Status = "draft" | "published";

interface PhotoState {
  // existing in DB
  id?: string;
  // url to display (https or blob:)
  url: string;
  // pending file to upload on save
  file?: File;
  // existing storage path (if previously uploaded)
  storagePath?: string | null;
  // marker for "this is the legacy item.photo_url cover"
  isLegacyCover?: boolean;
}

interface ItemState {
  // existing id, undefined if new
  id?: string;
  category: string;
  name: string;
  description: string;
  photos: PhotoState[];
  // existing legacy photo_url to preserve
  legacyPhotoUrl?: string | null;
  errors?: { name?: string };
}

interface MenuFormDialogProps {
  initialMenuId?: string | null;
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
}

const emptyForm = () => ({
  title: "",
  price_per_person: "",
  min_guests: "",
  max_guests: "",
  description: "",
  cover: null as PhotoState | null,
  status: "draft" as Status,
  items: [] as ItemState[],
});

const MenuFormDialog = ({ initialMenuId, open, onClose, onSaved }: MenuFormDialogProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [form, setForm] = useState(emptyForm());
  const [errors, setErrors] = useState<{ title?: string; price?: string; min?: string; max?: string }>({});
  const [expandedCats, setExpandedCats] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [step, setStep] = useState(0);
  const objectUrlsRef = useRef<string[]>([]);

  // Cleanup object URLs on close/unmount
  useEffect(() => {
    return () => {
      objectUrlsRef.current.forEach(u => URL.revokeObjectURL(u));
      objectUrlsRef.current = [];
    };
  }, []);

  const trackUrl = (url: string) => {
    objectUrlsRef.current.push(url);
    return url;
  };

  // Load existing menu when editing
  useEffect(() => {
    if (!open) return;
    if (!initialMenuId) {
      setForm(emptyForm());
      setErrors({});
      setExpandedCats({});
      setStep(0);
      return;
    }
    let active = true;
    (async () => {
      setLoading(true);
      const { data: menu } = await sb.from("menus").select("*").eq("id", initialMenuId).single();
      const { data: items } = await sb.from("menu_items").select("*").eq("menu_id", initialMenuId).order("position", { ascending: true });
      const itemIds = (items || []).map((i: any) => i.id);
      let photos: any[] = [];
      if (itemIds.length) {
        const { data: ph } = await sb.from("menu_item_photos").select("*").in("item_id", itemIds).order("position", { ascending: true });
        photos = ph || [];
      }
      if (!active) return;
      setForm({
        title: menu?.title || "",
        price_per_person: menu?.price_per_person?.toString() || "",
        min_guests: menu?.min_guests?.toString() || "",
        max_guests: menu?.max_guests?.toString() || "",
        description: menu?.description || "",
        cover: menu?.cover_photo_url ? { url: menu.cover_photo_url } : null,
        status: menu?.is_published ? "published" : "draft",
        items: (items || []).map((it: any) => ({
          id: it.id,
          category: it.category,
          name: it.name,
          description: it.description || "",
          legacyPhotoUrl: it.photo_url,
          photos: [
            ...(it.photo_url ? [{ url: it.photo_url, isLegacyCover: true } as PhotoState] : []),
            ...photos.filter(p => p.item_id === it.id).map(p => ({
              id: p.id, url: p.photo_url, storagePath: p.storage_path,
            })),
          ],
        })),
      });
      setStep(0);
      setLoading(false);
    })();
    return () => { active = false; };
  }, [open, initialMenuId]);

  if (!open) return null;

  const toggleCat = (k: string) => setExpandedCats(s => ({ ...s, [k]: !s[k] }));

  const validateFile = (file: File): string | null => {
    if (!ALLOWED.includes(file.type.toLowerCase())) return "Format accepté : JPG, PNG ou WEBP.";
    if (file.size > MAX_MENU_IMAGE_BYTES) return `Image trop lourde (max 15 Mo). Poids : ${(file.size / 1024 / 1024).toFixed(1)} Mo.`;
    return null;
  };

  const handleCoverPick = (file: File) => {
    const err = validateFile(file);
    if (err) { toast({ title: "Fichier invalide", description: err, variant: "destructive" }); return; }
    setForm(f => ({ ...f, cover: { url: trackUrl(URL.createObjectURL(file)), file } }));
  };

  const removeCover = () => setForm(f => ({ ...f, cover: null }));

  const addItem = (category: string) => {
    setForm(f => ({
      ...f,
      items: [...f.items, { category, name: "", description: "", photos: [] }],
    }));
    setExpandedCats(s => ({ ...s, [category]: true }));
  };

  const updateItem = (idx: number, patch: Partial<ItemState>) => {
    setForm(f => ({ ...f, items: f.items.map((it, i) => i === idx ? { ...it, ...patch } : it) }));
  };

  const removeItem = (idx: number) => {
    setForm(f => ({ ...f, items: f.items.filter((_, i) => i !== idx) }));
  };

  const addItemPhoto = (idx: number, file: File) => {
    const err = validateFile(file);
    if (err) { toast({ title: "Fichier invalide", description: err, variant: "destructive" }); return; }
    setForm(f => ({
      ...f,
      items: f.items.map((it, i) => {
        if (i !== idx) return it;
        if (it.photos.length >= MAX_PHOTOS_PER_ITEM) {
          toast({ title: "Limite atteinte", description: `10 photos maximum par plat.`, variant: "destructive" });
          return it;
        }
        return { ...it, photos: [...it.photos, { url: trackUrl(URL.createObjectURL(file)), file }] };
      }),
    }));
  };

  const removeItemPhoto = (itemIdx: number, photoIdx: number) => {
    setForm(f => ({
      ...f,
      items: f.items.map((it, i) => i === itemIdx ? { ...it, photos: it.photos.filter((_, j) => j !== photoIdx) } : it),
    }));
  };

  const validateAll = (): boolean => {
    const e: typeof errors = {};
    if (!form.title.trim()) e.title = "Le titre est obligatoire.";
    if (!form.price_per_person || isNaN(parseFloat(form.price_per_person)) || parseFloat(form.price_per_person) < 0) e.price = "Prix obligatoire.";
    if (!form.min_guests || isNaN(parseInt(form.min_guests)) || parseInt(form.min_guests) < 1) e.min = "Nombre minimum obligatoire.";
    if (form.max_guests) {
      const max = parseInt(form.max_guests);
      const min = parseInt(form.min_guests);
      if (isNaN(max) || max < 1) e.max = "Nombre maximum invalide.";
      else if (!isNaN(min) && max < min) e.max = "Doit être supérieur ou égal au minimum.";
    }
    setErrors(e);

    let itemsOk = true;
    setForm(f => ({
      ...f,
      items: f.items.map(it => {
        const ie: { name?: string } = {};
        if (!it.name.trim()) { ie.name = "Nom obligatoire."; itemsOk = false; }
        return { ...it, errors: ie };
      }),
    }));
    return Object.keys(e).length === 0 && itemsOk;
  };

  const continueToNextStep = () => {
    if (step === 0) {
      const nextErrors: typeof errors = {};
      if (!form.title.trim()) nextErrors.title = "Le titre est obligatoire.";
      if (!form.price_per_person || isNaN(parseFloat(form.price_per_person)) || parseFloat(form.price_per_person) < 0) nextErrors.price = "Prix obligatoire.";
      if (!form.min_guests || isNaN(parseInt(form.min_guests)) || parseInt(form.min_guests) < 1) nextErrors.min = "Nombre minimum obligatoire.";
      if (form.max_guests) {
        const max = parseInt(form.max_guests);
        const min = parseInt(form.min_guests);
        if (isNaN(max) || max < 1) nextErrors.max = "Nombre maximum invalide.";
        else if (!isNaN(min) && max < min) nextErrors.max = "Doit être supérieur ou égal au minimum.";
      }
      setErrors(nextErrors);
      if (Object.keys(nextErrors).length > 0) {
        toast({ title: "Informations à compléter", description: "Vérifiez les champs indiqués avant de continuer.", variant: "destructive" });
        return;
      }
    }
    setStep(current => Math.min(current + 1, STEPS.length - 1));
  };

  const uploadAndGetUrl = async (file: File, prefix: string) => {
    const compressed = await compressImage(file);
    const res = await uploadFile(BUCKET, user!.id, compressed, prefix);
    return res.publicUrl || "";
  };

  const handleSave = async () => {
    if (!user) return;
    if (!validateAll()) {
      toast({ title: "Champs manquants", description: "Merci de corriger les champs en rouge.", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      // 1) Upload cover if new
      let coverUrl = form.cover?.url || null;
      if (form.cover?.file) {
        coverUrl = await uploadAndGetUrl(form.cover.file, "cover");
      } else if (!form.cover) {
        coverUrl = null;
      }

      const menuPayload = {
        chef_id: user.id,
        title: form.title.trim(),
        description: form.description.trim() || null,
        price_per_person: parseFloat(form.price_per_person),
        min_guests: parseInt(form.min_guests),
        max_guests: form.max_guests ? parseInt(form.max_guests) : null,
        cover_photo_url: coverUrl,
        is_published: form.status === "published",
      };

      let menuId = initialMenuId;
      if (menuId) {
        const { error } = await sb.from("menus").update(menuPayload).eq("id", menuId);
        if (error) throw error;
      } else {
        const { data, error } = await sb.from("menus").insert(menuPayload).select("id").single();
        if (error) throw error;
        menuId = data.id;
      }

      // 2) Reconcile items
      const { data: existingItems } = await sb.from("menu_items").select("id").eq("menu_id", menuId);
      const keptItemIds = new Set(form.items.filter(i => i.id).map(i => i.id));
      const toDeleteItems = (existingItems || []).filter((i: any) => !keptItemIds.has(i.id)).map((i: any) => i.id);
      if (toDeleteItems.length) await sb.from("menu_items").delete().in("id", toDeleteItems);

      for (let pos = 0; pos < form.items.length; pos++) {
        const it = form.items[pos];
        const itemPayload: any = {
          menu_id: menuId,
          category: it.category,
          name: it.name.trim(),
          description: it.description.trim() || null,
          position: pos,
        };
        let itemId = it.id;
        if (itemId) {
          // preserve legacy photo_url only if a legacy-cover photo still present
          const stillHasLegacy = it.photos.some(p => p.isLegacyCover);
          itemPayload.photo_url = stillHasLegacy ? it.legacyPhotoUrl : null;
          await sb.from("menu_items").update(itemPayload).eq("id", itemId);
        } else {
          const { data: newItem, error } = await sb.from("menu_items").insert(itemPayload).select("id").single();
          if (error) throw error;
          itemId = newItem.id;
        }

        // Photos reconciliation:
        // Delete photos that previously existed (had id) but are no longer present.
        const { data: existingPhotos } = await sb.from("menu_item_photos").select("id").eq("item_id", itemId);
        const keptPhotoIds = new Set(it.photos.filter(p => p.id).map(p => p.id));
        const toDelPhotos = (existingPhotos || []).filter((p: any) => !keptPhotoIds.has(p.id)).map((p: any) => p.id);
        if (toDelPhotos.length) await sb.from("menu_item_photos").delete().in("id", toDelPhotos);

        // Upload new photos and insert; update positions for existing.
        for (let p = 0; p < it.photos.length; p++) {
          const ph = it.photos[p];
          if (ph.isLegacyCover) continue; // handled via menu_items.photo_url
          if (ph.file) {
            const url = await uploadAndGetUrl(ph.file, `item-${itemId}`);
            await sb.from("menu_item_photos").insert({ item_id: itemId, photo_url: url, position: p });
          }
          // existing photos: positions are best-effort, skip updates to keep it simple
        }
      }

      toast({ title: initialMenuId ? "Menu mis à jour !" : "Menu créé !" });
      onSaved();
      onClose();
    } catch (e: any) {
      toast({ title: "Erreur", description: e.message || "Sauvegarde impossible.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-foreground/60 z-50 flex items-start sm:items-center justify-center p-4 overflow-y-auto">
      <div className="bg-card rounded-2xl border border-border/70 shadow-soft w-full max-w-3xl my-8 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="border-b border-border p-5 shrink-0">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-medium text-foreground">{initialMenuId ? "Modifier le menu" : "Nouveau menu"}</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground" aria-label="Fermer">
            <X size={20} />
          </button>
          </div>
          <ol className="mt-5 grid grid-cols-4 gap-2" aria-label="Progression du menu">
            {STEPS.map((label, index) => (
              <li key={label} className="min-w-0">
                <div className={`h-1 rounded-full ${index <= step ? "bg-accent" : "bg-muted"}`} />
                <div className={`mt-2 flex items-center gap-1.5 text-[11px] sm:text-xs ${index === step ? "font-semibold text-foreground" : "text-muted-foreground"}`}>
                  <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] ${index < step ? "border-accent bg-accent text-accent-foreground" : index === step ? "border-accent text-accent" : "border-border"}`}>
                    {index < step ? <Check size={11} /> : index + 1}
                  </span>
                  <span className="hidden truncate sm:block">{label}</span>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-6 space-y-8">
          {loading ? (
            <div className="text-muted-foreground animate-pulse">Chargement…</div>
          ) : (
            <>
              {step === 0 && (
              <section className="space-y-4">
                <h3 className="font-serif font-medium text-foreground">Informations générales</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label>Titre du menu *</Label>
                    <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Menu Terre & Mer" aria-invalid={!!errors.title} />
                    {errors.title && <p className="text-xs text-destructive">{errors.title}</p>}
                  </div>
                  <div className="space-y-1.5">
                    <Label>Prix par personne (€) *</Label>
                    <Input type="number" min="0" step="0.01" value={form.price_per_person} onChange={e => setForm(f => ({ ...f, price_per_person: e.target.value }))} placeholder="65" aria-invalid={!!errors.price} />
                    {errors.price && <p className="text-xs text-destructive">{errors.price}</p>}
                  </div>
                  <div className="space-y-1.5">
                    <Label>Nombre minimum de personnes *</Label>
                    <Input type="number" min="1" step="1" value={form.min_guests} onChange={e => setForm(f => ({ ...f, min_guests: e.target.value }))} placeholder="2" aria-invalid={!!errors.min} />
                    {errors.min && <p className="text-xs text-destructive">{errors.min}</p>}
                  </div>
                  <div className="space-y-1.5">
                    <Label>Nombre maximum de personnes</Label>
                    <Input type="number" min="1" step="1" value={form.max_guests} onChange={e => setForm(f => ({ ...f, max_guests: e.target.value }))} placeholder="12" aria-invalid={!!errors.max} />
                    {errors.max ? <p className="text-xs text-destructive">{errors.max}</p> : <p className="text-xs text-muted-foreground">Optionnel — laissez vide si aucune limite.</p>}
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label>Description du menu</Label>
                    <Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Décrivez l'univers de votre menu…" rows={3} />
                  </div>
                </div>
              </section>
              )}

              {/* Cover */}
              {step === 1 && (
              <section className="space-y-3">
                <h3 className="font-serif font-medium text-foreground">Photo de couverture</h3>
                <p className="text-xs text-muted-foreground">Affichée sur la fiche du menu. JPG, PNG ou WEBP — 15 Mo max.</p>
                <div className="flex items-center gap-4">
                  <div className="relative w-32 h-32 rounded-lg overflow-hidden bg-muted shrink-0 border border-border">
                    {form.cover ? (
                      <>
                        <img src={form.cover.url} alt="Couverture" className="w-full h-full object-cover" />
                        <button type="button" onClick={removeCover} className="absolute top-1 right-1 w-6 h-6 rounded-full bg-foreground/70 text-background flex items-center justify-center" aria-label="Supprimer">
                          <X size={12} />
                        </button>
                      </>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center"><ImageIcon size={22} className="text-muted-foreground/40" /></div>
                    )}
                  </div>
                  <label className="cursor-pointer">
                    <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) handleCoverPick(f); e.target.value = ""; }} />
                    <span className="inline-flex items-center gap-2 px-3 py-2 text-sm rounded-lg border border-border bg-background hover:bg-muted transition-colors">
                      <Camera size={14} /> {form.cover ? "Changer la photo" : "Choisir une photo"}
                    </span>
                  </label>
                </div>
              </section>
              )}

              {/* Composition */}
              {step === 2 && (
              <section className="space-y-3">
                <h3 className="font-serif font-medium text-foreground">Composition du menu</h3>
                <div className="space-y-2">
                  {CATEGORIES.map(cat => {
                    const catItems = form.items.map((it, i) => ({ it, i })).filter(x => x.it.category === cat.key);
                    const opened = !!expandedCats[cat.key];
                    return (
                      <div key={cat.key} className="border border-border rounded-lg overflow-hidden">
                        <button type="button" onClick={() => toggleCat(cat.key)} className="w-full flex items-center justify-between p-3 hover:bg-muted/50 transition-colors">
                          <span className="font-medium text-sm text-foreground">{cat.label} <span className="text-muted-foreground">({catItems.length})</span></span>
                          {opened ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </button>
                        {opened && (
                          <div className="p-3 border-t border-border space-y-3 bg-background/40">
                            {catItems.map(({ it, i }) => (
                              <div key={i} className="p-3 bg-card rounded-lg border border-border space-y-3">
                                <div className="flex items-start gap-2">
                                  <div className="flex-1 space-y-2">
                                    <div className="space-y-1">
                                      <Input value={it.name} onChange={e => updateItem(i, { name: e.target.value })} placeholder="Nom du plat *" className="text-sm" aria-invalid={!!it.errors?.name} />
                                      {it.errors?.name && <p className="text-xs text-destructive">{it.errors.name}</p>}
                                    </div>
                                    <Textarea value={it.description} onChange={e => updateItem(i, { description: e.target.value })} placeholder="Description (optionnel)" rows={2} className="text-sm" />
                                  </div>
                                  <Button type="button" size="icon" variant="ghost" onClick={() => removeItem(i)} className="text-destructive hover:text-destructive shrink-0">
                                    <Trash2 size={14} />
                                  </Button>
                                </div>
                                <div className="flex flex-wrap gap-2 items-center">
                                  {it.photos.map((p, pi) => (
                                    <div key={pi} className="relative w-16 h-16 rounded-lg overflow-hidden bg-muted group border border-border">
                                      <img src={p.url} alt="" className="w-full h-full object-cover" />
                                      <button type="button" onClick={() => removeItemPhoto(i, pi)} className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-foreground/70 text-background opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center" aria-label="Supprimer">
                                        <X size={10} />
                                      </button>
                                    </div>
                                  ))}
                                  {it.photos.length < MAX_PHOTOS_PER_ITEM && (
                                    <label className="cursor-pointer">
                                      <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) addItemPhoto(i, f); e.target.value = ""; }} />
                                      <span className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg border border-dashed border-border bg-background hover:bg-muted transition-colors text-muted-foreground">
                                        <Camera size={12} /> Ajouter ({it.photos.length}/{MAX_PHOTOS_PER_ITEM})
                                      </span>
                                    </label>
                                  )}
                                </div>
                              </div>
                            ))}
                            <Button type="button" size="sm" variant="outline" onClick={() => addItem(cat.key)} className="rounded-lg text-xs">
                              <Plus size={12} className="mr-1" /> Ajouter un plat
                            </Button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
              )}

              {/* Status */}
              {step === 3 && (
              <section className="space-y-3">
                <h3 className="font-serif font-medium text-foreground">Statut du menu</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {([
                    { key: "draft", icon: Pencil, title: "Brouillon", desc: "Votre menu est sauvegardé mais invisible pour les clients. Vous pouvez continuer à le modifier avant de le publier." },
                    { key: "published", icon: Eye, title: "Publié", desc: "Votre menu est visible par les clients et peut être sélectionné lors d'une réservation." },
                  ] as const).map(opt => {
                    const Icon = opt.icon;
                    const selected = form.status === opt.key;
                    const accentClass = opt.key === "published" ? "border-accent bg-accent/5" : "border-foreground bg-foreground/5";
                    return (
                      <button
                        type="button"
                        key={opt.key}
                        onClick={() => setForm(f => ({ ...f, status: opt.key as Status }))}
                        className={`text-left p-4 rounded-lg border-2 transition-all ${selected ? accentClass : "border-border hover:border-muted-foreground/30 bg-card"}`}
                      >
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className={`w-8 h-8 rounded-full flex items-center justify-center ${opt.key === "published" ? "bg-accent/15 text-accent" : "bg-muted text-foreground"}`}>
                            <Icon size={14} />
                          </span>
                          <span className="font-serif font-medium text-foreground">{opt.title}</span>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">{opt.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </section>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-border p-4 flex items-center justify-between gap-2 shrink-0 bg-card">
          <div>
            {step > 0 ? (
              <Button variant="ghost" onClick={() => setStep(current => current - 1)} disabled={saving}>
                <ArrowLeft size={15} className="mr-2" /> Précédent
              </Button>
            ) : (
              <Button variant="ghost" onClick={onClose} disabled={saving}>Annuler</Button>
            )}
          </div>
          {step < STEPS.length - 1 ? (
            <Button onClick={continueToNextStep} disabled={loading} className="btn-brand-olive">
              Continuer <ArrowRight size={15} className="ml-2" />
            </Button>
          ) : (
            <Button onClick={handleSave} disabled={saving || loading} className="btn-brand-olive">
              {saving && <Loader2 size={14} className="mr-2 animate-spin" />}
              {saving ? "Enregistrement…" : "Enregistrer le menu"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default MenuFormDialog;
