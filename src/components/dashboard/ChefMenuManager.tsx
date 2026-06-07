import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, Image as ImageIcon, Eye, EyeOff, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import MenuFormDialog from "./MenuFormDialog";

const sb = supabase as any;

interface Menu {
  id: string;
  chef_id: string;
  title: string;
  description: string | null;
  price_per_person: number | null;
  min_guests: number | null;
  cover_photo_url: string | null;
  is_published: boolean;
  created_at: string;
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
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl font-bold text-foreground">Mes menus</h1>
        <Button onClick={openNew} className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-lg">
          <Plus size={16} className="mr-2" /> Nouveau menu
        </Button>
      </div>

      {menus.length === 0 ? (
        <div className="bg-card rounded-xl border border-border p-12 text-center">
          <p className="text-muted-foreground">Aucun menu créé. Commencez par en créer un !</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {menus.map(menu => (
            <div key={menu.id} className="bg-card rounded-xl border border-border overflow-hidden flex flex-col">
              <div className="relative aspect-[16/9] bg-muted">
                {menu.cover_photo_url ? (
                  <img src={menu.cover_photo_url} alt={menu.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center"><ImageIcon size={28} className="text-muted-foreground/30" /></div>
                )}
                <span
                  className={`absolute top-2 left-2 px-2.5 py-1 rounded-full text-xs font-semibold ${
                    menu.is_published
                      ? "bg-green-600 text-white"
                      : "bg-muted-foreground/90 text-background"
                  }`}
                >
                  {menu.is_published ? "Publié" : "Brouillon"}
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col gap-3">
                <div className="flex-1">
                  <h3 className="font-serif font-bold text-foreground truncate">{menu.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    {menu.price_per_person ? `${Number(menu.price_per_person)}€/pers.` : "Prix non défini"}
                    {menu.min_guests ? ` · min ${menu.min_guests} pers.` : ""}
                    {" · "}{menu.items_count || 0} plat(s)
                  </p>
                </div>
                <div className="flex items-center gap-1 justify-end">
                  <Button size="icon" variant="ghost" onClick={() => togglePublish(menu)} title={menu.is_published ? "Dépublier" : "Publier"}>
                    {menu.is_published ? <EyeOff size={16} /> : <Eye size={16} />}
                  </Button>
                  <Button size="icon" variant="ghost" onClick={() => openEdit(menu.id)} title="Modifier"><Pencil size={16} /></Button>
                  <Button size="icon" variant="ghost" onClick={() => handleDeleteMenu(menu.id)} className="text-destructive hover:text-destructive" title="Supprimer"><Trash2 size={16} /></Button>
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
