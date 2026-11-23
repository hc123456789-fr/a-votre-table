import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, Image as ImageIcon, Eye, EyeOff, Pencil, UtensilsCrossed } from "lucide-react";
import { Button } from "@/components/ui/button";
import MenuFormDialog from "./MenuFormDialog";
import GuidedEmptyState from "./GuidedEmptyState";

const sb = supabase as any;

interface Menu {
  id: string;
  chef_id: string;
  title: string;
  description: string | null;
  price_per_person: number | null;
  min_guests: number | null;
  max_guests: number | null;
  cover_photo_url: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
  items_count?: number;
}

const ChefMenuManager = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [menus, setMenus] = useState<Menu[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const fetchMenus = useCallback(async () => {
    if (!user) return;
    const { data: menuData } = await sb
      .from("menus")
      .select("*")
      .eq("chef_id", user.id)
      .order("created_at", { ascending: false });
    if (menuData) {
      const ids = menuData.map((m: any) => m.id);
      let counts: Record<string, number> = {};
      if (ids.length) {
        const { data: items } = await sb.from("menu_items").select("menu_id").in("menu_id", ids);
        (items || []).forEach((i: any) => { counts[i.menu_id] = (counts[i.menu_id] || 0) + 1; });
      }
      setMenus(menuData.map((m: any) => ({ ...m, items_count: counts[m.id] || 0 })));
    }
    setLoading(false);
  }, [user]);

  useEffect(() => { fetchMenus(); }, [fetchMenus]);

  const openNew = () => { setEditingId(null); setFormOpen(true); };
  const openEdit = (id: string) => { setEditingId(id); setFormOpen(true); };

  const handleDeleteMenu = async (id: string) => {
    if (!confirm("Supprimer ce menu et tous ses plats ?")) return;
    const { error } = await sb.from("menus").delete().eq("id", id);
    if (error) { toast({ title: "Erreur", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Menu supprimé" });
    fetchMenus();
  };

  const togglePublish = async (menu: Menu) => {
    const { error } = await sb.from("menus").update({ is_published: !menu.is_published }).eq("id", menu.id);
    if (error) { toast({ title: "Erreur", description: error.message, variant: "destructive" }); return; }
    toast({ title: menu.is_published ? "Menu dépublié" : "Menu publié !" });
    fetchMenus();
  };

  if (loading) return <div className="animate-pulse text-muted-foreground">Chargement des menus...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-serif text-3xl font-medium text-foreground">Mes menus</h1>
        <Button onClick={openNew} className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-lg">
          <Plus size={16} className="mr-2" /> Nouveau menu
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-xs font-medium text-muted-foreground">Menus publiés</p>
          <p className="mt-1 font-serif text-2xl font-medium text-foreground">{menus.filter(menu => menu.is_published).length}</p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-xs font-medium text-muted-foreground">Brouillons</p>
          <p className="mt-1 font-serif text-2xl font-medium text-foreground">{menus.filter(menu => !menu.is_published).length}</p>
        </div>
      </div>

      {menus.length === 0 ? (
        <GuidedEmptyState
          icon={UtensilsCrossed}
          title="Créez votre premier menu"
          description="Vous n'avez pas encore créé de menu. Créez votre premier menu afin que les clients puissent réserver vos prestations."
          actionLabel="Créer un menu"
          onAction={openNew}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {menus.map(menu => (
            <div key={menu.id} className="bg-card rounded-2xl border border-border/70 shadow-soft overflow-hidden flex flex-col">
              <div className="relative aspect-[16/9] bg-muted">
                {menu.cover_photo_url ? (
                  <img src={menu.cover_photo_url} alt={menu.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center"><ImageIcon size={28} className="text-muted-foreground/30" /></div>
                )}
                <span className={`absolute left-3 top-3 rounded-full border px-2.5 py-1 text-xs font-semibold ${menu.is_published ? "border-accent/30 bg-accent/90 text-accent-foreground" : "border-border bg-card/95 text-foreground"}`}>
                  {menu.is_published ? "Publié" : "Brouillon"}
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col gap-3">
                <div className="flex-1">
                  <h3 className="font-serif font-medium text-foreground truncate">{menu.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {menu.price_per_person ? `${Number(menu.price_per_person)}€/pers.` : "Prix non défini"}
                    {menu.min_guests ? ` · ${menu.min_guests}${menu.max_guests ? `–${menu.max_guests}` : "+"} pers.` : ""}
                    {" · "}{menu.items_count || 0} plat(s)
                  </p>
                  {menu.updated_at && (
                    <p className="mt-2 text-xs text-muted-foreground">Modifié le {new Date(menu.updated_at).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" })}</p>
                  )}
                </div>
                <div className="flex items-center justify-end gap-1 border-t border-border pt-3">
                  <Button size="icon" variant="ghost" onClick={() => togglePublish(menu)} title={menu.is_published ? "Dépublier" : "Publier"} aria-label={menu.is_published ? "Dépublier le menu" : "Publier le menu"}>
                    {menu.is_published ? <EyeOff size={16} /> : <Eye size={16} />}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => openEdit(menu.id)}><Pencil size={15} className="mr-1.5" />Modifier</Button>
                  <Button size="sm" variant="ghost" onClick={() => handleDeleteMenu(menu.id)} className="text-destructive hover:text-destructive"><Trash2 size={15} className="mr-1.5" />Supprimer</Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <MenuFormDialog
        open={formOpen}
        initialMenuId={editingId}
        onClose={() => setFormOpen(false)}
        onSaved={fetchMenus}
      />
    </div>
  );
};

export default ChefMenuManager;
