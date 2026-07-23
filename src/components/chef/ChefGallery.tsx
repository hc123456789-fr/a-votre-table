import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Images } from "lucide-react";

interface ChefGalleryProps {
  chefId: string;
  fallbackAvatarUrl?: string | null;
  chefName?: string | null;
}

const MAX_PHOTOS = 12;

const ChefGallery = ({ chefId, fallbackAvatarUrl, chefName }: ChefGalleryProps) => {
  const [photos, setPhotos] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from("menus")
        .select("id, is_published, menu_items(id, menu_item_photos(photo_url, position))")
        .eq("chef_id", chefId)
        .eq("is_published", true);
      if (cancelled) return;

      const urls: string[] = [];
      for (const menu of (data as any[]) || []) {
        for (const item of menu.menu_items || []) {
          const sorted = [...(item.menu_item_photos || [])].sort(
            (a: any, b: any) => (a.position ?? 0) - (b.position ?? 0)
          );
          for (const p of sorted) {
            if (p?.photo_url) urls.push(p.photo_url);
            if (urls.length >= MAX_PHOTOS) break;
          }
          if (urls.length >= MAX_PHOTOS) break;
        }
        if (urls.length >= MAX_PHOTOS) break;
      }
      setPhotos(urls);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [chefId]);

  const hasPhotos = photos.length > 0;
  const displayed = hasPhotos ? photos : fallbackAvatarUrl ? [fallbackAvatarUrl] : [];

  const close = useCallback(() => setOpenIndex(null), []);
  const prev = useCallback(
    () => setOpenIndex((i) => (i === null ? null : (i - 1 + displayed.length) % displayed.length)),
    [displayed.length]
  );
  const next = useCallback(
    () => setOpenIndex((i) => (i === null ? null : (i + 1) % displayed.length)),
    [displayed.length]
  );

  useEffect(() => {
    if (openIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") prev();
      else if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openIndex, prev, next]);

  if (loading) {
    return (
      <div className="grid grid-cols-4 gap-2 rounded-2xl overflow-hidden aspect-[2/1] animate-pulse">
        <div className="col-span-2 row-span-2 bg-muted" />
        <div className="bg-muted" />
        <div className="bg-muted" />
        <div className="bg-muted" />
        <div className="bg-muted" />
      </div>
    );
  }

  if (displayed.length === 0) return null;

  // Single photo layout (fallback avatar or a single menu photo)
  if (displayed.length === 1) {
    return (
      <>
        <button
          type="button"
          onClick={() => setOpenIndex(0)}
          className="block w-full rounded-2xl overflow-hidden bg-muted aspect-[16/9] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          aria-label="Agrandir la photo"
        >
          <img
            src={displayed[0]}
            alt={chefName ? `${chefName} — photo` : "Photo du chef"}
            className="w-full h-full object-cover"
          />
        </button>
        <Lightbox
          photos={displayed}
          index={openIndex}
          onClose={close}
          onPrev={prev}
          onNext={next}
        />
      </>
    );
  }

  const [hero, ...rest] = displayed;
  const thumbs = rest.slice(0, 4);
  const extraCount = displayed.length - (1 + thumbs.length);

  return (
    <div className="relative">
      <div className="grid grid-cols-4 grid-rows-2 gap-2 rounded-2xl overflow-hidden aspect-[2/1]">
        <button
          type="button"
          onClick={() => setOpenIndex(0)}
          className="col-span-2 row-span-2 bg-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          aria-label="Agrandir la photo principale"
        >
          <img src={hero} alt={chefName ? `${chefName} — plat principal` : "Plat"} className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-500" />
        </button>
        {thumbs.map((url, i) => (
          <button
            key={url + i}
            type="button"
            onClick={() => setOpenIndex(i + 1)}
            className="bg-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            aria-label={`Agrandir la photo ${i + 2}`}
          >
            <img src={url} alt={chefName ? `${chefName} — plat ${i + 2}` : `Plat ${i + 2}`} className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-500" />
          </button>
        ))}
      </div>
      {displayed.length > 1 && (
        <button
          type="button"
          onClick={() => setOpenIndex(0)}
          className="absolute bottom-4 right-4 inline-flex items-center gap-2 px-4 py-2 bg-background/95 border border-border rounded-lg text-sm font-semibold shadow-soft hover:bg-background transition-colors"
        >
          <Images size={16} />
          Voir toutes les photos{extraCount > 0 ? ` (${displayed.length})` : ""}
        </button>
      )}
      <Lightbox
        photos={displayed}
        index={openIndex}
        onClose={close}
        onPrev={prev}
        onNext={next}
      />
    </div>
  );
};

const Lightbox = ({
  photos,
  index,
  onClose,
  onPrev,
  onNext,
}: {
  photos: string[];
  index: number | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) => (
  <Dialog open={index !== null} onOpenChange={(open) => !open && onClose()}>
    <DialogContent className="max-w-5xl p-0 bg-background border-none">
      {index !== null && (
        <div className="relative aspect-[4/3] bg-black flex items-center justify-center">
          <img
            src={photos[index]}
            alt={`Photo ${index + 1} sur ${photos.length}`}
            className="max-w-full max-h-full object-contain"
          />
          {photos.length > 1 && (
            <>
              <Button
                type="button"
                variant="secondary"
                size="icon"
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full"
                onClick={onPrev}
                aria-label="Photo précédente"
              >
                <ChevronLeft size={18} />
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="icon"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full"
                onClick={onNext}
                aria-label="Photo suivante"
              >
                <ChevronRight size={18} />
              </Button>
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-background/80 text-xs font-medium">
                {index + 1} / {photos.length}
              </div>
            </>
          )}
        </div>
      )}
    </DialogContent>
  </Dialog>
);

export default ChefGallery;
