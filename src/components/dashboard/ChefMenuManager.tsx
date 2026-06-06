import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, Image, Eye, EyeOff, Pencil, ChevronDown, ChevronUp, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import ImageUploadButton from "@/components/upload/ImageUploadButton";

const sb = supabase as any;
const BUCKET = "menu-photos";

const CATEGORIES = [
  { key: "amuse_bouche", label: "Amuse-bouches" },
  { key: "entree", label: "Entrées" },
  { key: "plat", label: "Plats" },
  { key: "fromage", label: "Fromages" },
  { key: "dessert", label: "Desserts" },
];

interface MenuItemPhoto { id: string; item_id: string; photo_url: string; storage_path: string | null; position: number; }
interface MenuItem {
  id: string; menu_id: string; category: string; name: string;
  description: string | null; photo_url: string | null; position: number;
  photos?: MenuItemPhoto[];
}
interface Menu {
  id: string; chef_id: string; title: string; description: string | null;
  price_per_person: number | null; cover_photo_url: string | null;
  is_published: boolean; created_at: string; items?: MenuItem[];
}

const ChefMenuManager = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [menus, setMenus] = useState<Menu[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingMenu, setEditingMenu] = useState<Menu | null>(null);
  const [expandedMenu, setExpandedMenu] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", price_per_person: "" });
  const [addingItem, setAddingItem] = useState<string | null>(null);
  const [itemForm, setItemForm] = useState({ name: "", description: "", category: "plat" });

  const fetchMenus = useCallback(async () => {
    if (!user) return;
    const { data: menuData } = await sb.from("menus").select("*").eq("chef_id", user.id).order("created_at", { ascending: false });
    if (menuData) {
      const menuIds = menuData.map((m: any) => m.id);
      let items: MenuItem[] = [];
      let photos: MenuItemPhoto[] = [];
      if (menuIds.length > 0) {
        const [{ data: itemData }, { data: photoData }] = await Promise.all([
          sb.from("menu_items").select("*").in("menu_id", menuIds).order("position", { ascending: true }),
          sb.from("menu_item_photos").select("*").order("position", { ascending: true }),
        ]);
        items = itemData || [];
        photos = photoData || [];
      }
      const itemsWithPhotos = items.map(it => ({ ...it, photos: photos.filter(p => p.item_id === it.id) }));
      setMenus(menuData.map((m: any) => ({ ...m, items: itemsWithPhotos.filter(i => i.menu_id === m.id) })));
    }
    setLoading(false);
  }, [user]);

  useEffect(() => { fetchMenus(); }, [fetchMenus]);

  const handleCreateMenu = async () => {
    if (!form.title.trim()) return;
    const { error } = await sb.from("menus").insert({
      chef_id: user!.id,
      title: form.title.trim(),
      description: form.description.trim() || null,
      price_per_person: form.price_per_person ? parseFloat(form.price_per_person) : null,
    });
    if (error) { toast({ title: "Erreur", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Menu créé !" });
    setForm({ title: "", description: "", price_per_person: "" });
    setShowForm(false);
    fetchMenus();
  };

  const handleUpdateMenu = async () => {
    if (!editingMenu) return;
    await sb.from("menus").update({
      title: form.title.trim(),
      description: form.description.trim() || null,
      price_per_person: form.price_per_person ? parseFloat(form.price_per_person) : null,
    }).eq("id", editingMenu.id);
    toast({ title: "Menu mis à jour !" });
    setEditingMenu(null);
    setShowForm(false);
    fetchMenus();
  };

  const handleDeleteMenu = async (id: string) => {
    await sb.from("menus").delete().eq("id", id);
    toast({ title: "Menu supprimé" });
    fetchMenus();
  };

  const togglePublish = async (menu: Menu) => {
    await sb.from("menus").update({ is_published: !menu.is_published }).eq("id", menu.id);
    toast({ title: menu.is_published ? "Menu dépublié" : "Menu publié !" });
    fetchMenus();
  };

  const handleCoverUploaded = async (menuId: string, publicUrl: string, path: string) => {
    await sb.from("menus").update({ cover_photo_url: publicUrl }).eq("id", menuId);
    fetchMenus();
  };

  const handleAddItem = async (menuId: string) => {
    if (!itemForm.name.trim()) return;
    const items = menus.find(m => m.id === menuId)?.items || [];
    const maxPos = items.length > 0 ? Math.max(...items.map(i => i.position)) + 1 : 0;
    const { error } = await sb.from("menu_items").insert({
      menu_id: menuId,
      name: itemForm.name.trim(),
      description: itemForm.description.trim() || null,
      category: itemForm.category,
      position: maxPos,
    });
    if (error) { toast({ title: "Erreur", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Plat ajouté !" });
    setItemForm({ name: "", description: "", category: "plat" });
    setAddingItem(null);
    fetchMenus();
  };

  const handleDeleteItem = async (itemId: string) => {
    await sb.from("menu_items").delete().eq("id", itemId);
    fetchMenus();
  };

  const handleAddItemPhoto = async (item: MenuItem, publicUrl: string, path: string) => {
    // First photo also sets the cover (photo_url on the item) for backwards compat
    if (!item.photo_url) {
      await sb.from("menu_items").update({ photo_url: publicUrl }).eq("id", item.id);
    } else {
      const nextPos = (item.photos?.length || 0) + 1;
      await sb.from("menu_item_photos").insert({
        item_id: item.id, photo_url: publicUrl, storage_path: path, position: nextPos,
      });
    }
    fetchMenus();
  };

  const handleDeleteItemPhoto = async (item: MenuItem, photo: { id?: string; url: string; isCover: boolean }) => {
    if (photo.isCover) {
      // Promote first additional photo to cover, or clear
      const additional = item.photos || [];
      if (additional.length > 0) {
        const promoted = additional[0];
        await sb.from("menu_items").update({ photo_url: promoted.photo_url }).eq("id", item.id);
        await sb.from("menu_item_photos").delete().eq("id", promoted.id);
      } else {
        await sb.from("menu_items").update({ photo_url: null }).eq("id", item.id);
      }
    } else if (photo.id) {
      await sb.from("menu_item_photos").delete().eq("id", photo.id);
    }
    fetchMenus();
  };

  const startEdit = (menu: Menu) => {
    setEditingMenu(menu);
    setForm({ title: menu.title, description: menu.description || "", price_per_person: menu.price_per_person?.toString() || "" });
    setShowForm(true);
  };

  if (loading) return <div className="animate-pulse text-muted-foreground">Chargement des menus...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl font-bold text-foreground">Mes menus</h1>
        <Button onClick={() => { setEditingMenu(null); setForm({ title: "", description: "", price_per_person: "" }); setShowForm(true); }} className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-lg">
          <Plus size={16} className="mr-2" /> Nouveau menu
        </Button>
      </div>

      {showForm && (
        <div className="bg-card rounded-xl border border-border p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif font-bold text-foreground text-lg">{editingMenu ? "Modifier le menu" : "Créer un menu"}</h2>
            <button onClick={() => { setShowForm(false); setEditingMenu(null); }} className="text-muted-foreground hover:text-foreground"><X size={18} /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2"><Label>Titre du menu *</Label>
              <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Menu Terre & Mer" /></div>
            <div className="space-y-2"><Label>Prix par personne (€)</Label>
              <Input type="number" value={form.price_per_person} onChange={e => setForm(f => ({ ...f, price_per_person: e.target.value }))} placeholder="65" /></div>
          </div>
          <div className="space-y-2"><Label>Description</Label>
            <Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Décrivez votre menu..." rows={3} /></div>
          <Button onClick={editingMenu ? handleUpdateMenu : handleCreateMenu} className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-lg">
            {editingMenu ? "Enregistrer" : "Créer le menu"}
          </Button>
        </div>
      )}

      {menus.length === 0 && !showForm ? (
        <div className="bg-card rounded-xl border border-border p-12 text-center">
          <p className="text-muted-foreground">Aucun menu créé. Commencez par en créer un !</p>
        </div>
      ) : (
        <div className="space-y-4">
          {menus.map(menu => (
            <div key={menu.id} className="bg-card rounded-xl border border-border overflow-hidden">
              <div className="p-5 flex items-center gap-4">
                <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-muted shrink-0">
                  {menu.cover_photo_url ? (
                    <img src={menu.cover_photo_url} alt={menu.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Image size={20} className="text-muted-foreground/30" />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-serif font-bold text-foreground truncate">{menu.title}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${menu.is_published ? "bg-accent/10 text-accent" : "bg-muted text-muted-foreground"}`}>
                      {menu.is_published ? "Publié" : "Brouillon"}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground truncate">
                    {menu.price_per_person ? `${Number(menu.price_per_person)}€/pers.` : "Prix non défini"}
                    {" · "}{menu.items?.length || 0} plat(s)
                  </p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <ImageUploadButton
                    bucket={BUCKET} prefix={`cover-${menu.id}`} variant="ghost" size="icon"
                    label=""
                    onUploaded={({ publicUrl, path }) => publicUrl && handleCoverUploaded(menu.id, publicUrl, path)}
                  />
                  <Button size="icon" variant="ghost" onClick={() => togglePublish(menu)} title={menu.is_published ? "Dépublier" : "Publier"}>
                    {menu.is_published ? <EyeOff size={16} /> : <Eye size={16} />}
                  </Button>
                  <Button size="icon" variant="ghost" onClick={() => startEdit(menu)}><Pencil size={16} /></Button>
                  <Button size="icon" variant="ghost" onClick={() => handleDeleteMenu(menu.id)} className="text-destructive hover:text-destructive"><Trash2 size={16} /></Button>
                  <Button size="icon" variant="ghost" onClick={() => setExpandedMenu(expandedMenu === menu.id ? null : menu.id)}>
                    {expandedMenu === menu.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </Button>
                </div>
              </div>

              {expandedMenu === menu.id && (
                <div className="border-t border-border p-5 space-y-4">
                  {CATEGORIES.map(cat => {
                    const catItems = (menu.items || []).filter(i => i.category === cat.key);
                    if (catItems.length === 0 && addingItem !== `${menu.id}-${cat.key}`) return null;
                    return (
                      <div key={cat.key}>
                        <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-2">{cat.label}</h4>
                        <div className="space-y-3">
                          {catItems.map(item => {
                            const allPhotos: { id?: string; url: string; isCover: boolean }[] = [
                              ...(item.photo_url ? [{ url: item.photo_url, isCover: true }] : []),
                              ...((item.photos || []).map(p => ({ id: p.id, url: p.photo_url, isCover: false }))),
                            ];
                            return (
                              <div key={item.id} className="p-3 bg-background rounded-lg space-y-3">
                                <div className="flex items-start gap-3">
                                  <div className="flex-1 min-w-0">
                                    <p className="font-medium text-foreground text-sm">{item.name}</p>
                                    {item.description && <p className="text-xs text-muted-foreground">{item.description}</p>}
                                  </div>
                                  <Button size="icon" variant="ghost" onClick={() => handleDeleteItem(item.id)} className="text-destructive hover:text-destructive shrink-0"><Trash2 size={14} /></Button>
                                </div>
                                <div className="flex flex-wrap gap-2 items-center">
                                  {allPhotos.map((p, idx) => (
                                    <div key={p.id || `cover-${idx}`} className="relative w-16 h-16 rounded-lg overflow-hidden bg-muted group">
                                      <img src={p.url} alt={`${item.name} ${idx + 1}`} className="w-full h-full object-cover" />
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteItemPhoto(item, p)}
                                        className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-foreground/70 text-background opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                                        aria-label="Supprimer la photo"
                                      >
                                        <X size={10} />
                                      </button>
                                    </div>
                                  ))}
                                  <ImageUploadButton
                                    bucket={BUCKET} prefix={`item-${item.id}`}
                                    label={allPhotos.length === 0 ? "Ajouter une photo" : "Ajouter"}
                                    withPreview
                                    onUploaded={({ publicUrl, path }) => publicUrl && handleAddItemPhoto(item, publicUrl, path)}
                                  />
                                </div>
                              </div>
                            );
                          })}
                          {addingItem === `${menu.id}-${cat.key}` && (
                            <div className="p-3 bg-background rounded-lg space-y-3">
                              <Input value={itemForm.name} onChange={e => setItemForm(f => ({ ...f, name: e.target.value }))} placeholder="Nom du plat" className="text-sm" />
                              <Input value={itemForm.description} onChange={e => setItemForm(f => ({ ...f, description: e.target.value }))} placeholder="Description (optionnel)" className="text-sm" />
                              <div className="flex gap-2">
                                <Button size="sm" onClick={() => { setItemForm(f => ({ ...f, category: cat.key })); handleAddItem(menu.id); }} className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-lg text-xs">Ajouter</Button>
                                <Button size="sm" variant="ghost" onClick={() => setAddingItem(null)} className="text-xs">Annuler</Button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  <div className="flex flex-wrap gap-2 pt-2">
                    {CATEGORIES.map(cat => (
                      <Button
                        key={cat.key} size="sm" variant="outline" className="rounded-lg text-xs"
                        onClick={() => { setItemForm({ name: "", description: "", category: cat.key }); setAddingItem(`${menu.id}-${cat.key}`); }}
                      >
                        <Plus size={12} className="mr-1" /> {cat.label}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ChefMenuManager;
