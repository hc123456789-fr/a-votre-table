import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { UtensilsCrossed, Image } from "lucide-react";

const sb = supabase as any;

const CATEGORIES = [
  { key: "amuse_bouche", label: "Amuse-bouches" },
  { key: "entree", label: "Entrées" },
  { key: "plat", label: "Plats" },
  { key: "fromage", label: "Fromages" },
  { key: "dessert", label: "Desserts" },
];

interface MenuItem {
  id: string;
  category: string;
  name: string;
  description: string | null;
  photo_url: string | null;
  position: number;
  photos?: { id: string; photo_url: string; position: number }[];
}

interface Menu {
  id: string;
  title: string;
  description: string | null;
  price_per_person: number | null;
  cover_photo_url: string | null;
  items: MenuItem[];
}

interface MenuDisplayProps {
  chefId: string;
}

const MenuDisplay = ({ chefId }: MenuDisplayProps) => {
  const [menus, setMenus] = useState<Menu[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMenu, setSelectedMenu] = useState<string | null>(null);

  useEffect(() => {
    const fetchMenus = async () => {
      const { data: menuData } = await sb
        .from("menus")
        .select("*")
        .eq("chef_id", chefId)
        .eq("is_published", true)
        .order("created_at", { ascending: false });

      if (menuData && menuData.length > 0) {
        const menuIds = menuData.map((m: any) => m.id);
        const { data: itemData } = await sb
          .from("menu_items")
          .select("*")
          .in("menu_id", menuIds)
          .order("position", { ascending: true });

        const items = itemData || [];
        const itemIds = items.map((i: any) => i.id);
        let photos: any[] = [];
        if (itemIds.length > 0) {
          const { data: photoData } = await sb
            .from("menu_item_photos")
            .select("*")
            .in("item_id", itemIds)
            .order("position", { ascending: true });
          photos = photoData || [];
        }

        const enriched = menuData.map((m: any) => ({
          ...m,
          items: items
            .filter((i: any) => i.menu_id === m.id)
            .map((i: any) => ({ ...i, photos: photos.filter((p: any) => p.item_id === i.id) })),
        }));
        setMenus(enriched);
        setSelectedMenu(enriched[0]?.id || null);
      }
      setLoading(false);
    };
    fetchMenus();
  }, [chefId]);

  if (loading) return <div className="animate-pulse h-32 bg-muted rounded-xl" />;
  if (menus.length === 0) return null;

  const activeMenu = menus.find(m => m.id === selectedMenu);

  return (
    <div>
      <h2 className="text-2xl font-serif font-medium text-foreground mb-6">
        Menus <span className="text-muted-foreground font-normal text-lg">({menus.length})</span>
      </h2>

      {/* Menu tabs */}
      {menus.length > 1 && (
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {menus.map(menu => (
            <button
              key={menu.id}
              onClick={() => setSelectedMenu(menu.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                selectedMenu === menu.id
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {menu.title}
              {menu.price_per_person && ` · ${Number(menu.price_per_person)}€`}
            </button>
          ))}
        </div>
      )}

      {/* Active menu display */}
      {activeMenu && (
        <div className="bg-card rounded-2xl border border-border/70 shadow-soft overflow-hidden">
          {/* Cover + header */}
          {activeMenu.cover_photo_url && (
            <div className="aspect-[21/9] overflow-hidden">
              <img src={activeMenu.cover_photo_url} alt={activeMenu.title} className="w-full h-full object-cover" />
            </div>
          )}
          <div className="p-6">
            <div className="flex items-start justify-between mb-2">
              <h3 className="text-xl font-serif font-medium text-foreground">{activeMenu.title}</h3>
              {activeMenu.price_per_person && (
                <span className="text-lg font-bold text-foreground whitespace-nowrap">
                  {Number(activeMenu.price_per_person)}€<span className="text-sm font-normal text-muted-foreground">/pers.</span>
                </span>
              )}
            </div>
            {activeMenu.description && (
              <p className="text-muted-foreground text-sm mb-6">{activeMenu.description}</p>
            )}

            {/* Items by category */}
            <div className="space-y-6">
              {CATEGORIES.map(cat => {
                const items = activeMenu.items.filter(i => i.category === cat.key);
                if (items.length === 0) return null;
                return (
                  <div key={cat.key}>
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
                      <UtensilsCrossed size={12} /> {cat.label}
                    </h4>
                    <div className="space-y-4">
                      {items.map(item => {
                        const gallery = [
                          ...(item.photo_url ? [item.photo_url] : []),
                          ...((item.photos || []).map(p => p.photo_url)),
                        ];
                        return (
                          <div key={item.id} className="flex gap-4 items-start">
                            {gallery.length > 0 && (
                              <div className="w-16 h-16 rounded-lg overflow-hidden bg-muted shrink-0">
                                <img src={gallery[0]} alt={item.name} className="w-full h-full object-cover" />
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-foreground">{item.name}</p>
                              {item.description && (
                                <p className="text-sm text-muted-foreground mt-0.5">{item.description}</p>
                              )}
                              {gallery.length > 1 && (
                                <div className="flex gap-2 mt-2 overflow-x-auto">
                                  {gallery.slice(1).map((url, i) => (
                                    <img
                                      key={i}
                                      src={url}
                                      alt={`${item.name} ${i + 2}`}
                                      className="w-14 h-14 rounded-md object-cover shrink-0"
                                    />
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MenuDisplay;
