import { useRef, useState } from "react";
import { Camera, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { compressImage, uploadFile, validateImageFile, UploadResult } from "@/lib/uploads";

interface ImageUploadButtonProps {
  bucket: string;
  prefix?: string;
  onUploaded: (result: UploadResult) => void | Promise<void>;
  label?: string;
  className?: string;
  /** If true, show inline preview before confirming upload. Default false (upload immediately). */
  withPreview?: boolean;
  variant?: "default" | "outline" | "ghost";
  size?: "sm" | "default" | "lg" | "icon";
}

const ImageUploadButton = ({
  bucket,
  prefix = "img",
  onUploaded,
  label = "Ajouter une photo",
  className,
  withPreview = false,
  variant = "outline",
  size = "sm",
}: ImageUploadButtonProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<{ file: File; preview: string } | null>(null);

  const handleFile = async (file: File) => {
    const err = validateImageFile(file);
    if (err) {
      toast({ title: "Fichier invalide", description: err, variant: "destructive" });
      return;
    }
    if (withPreview) {
      setPending({ file, preview: URL.createObjectURL(file) });
    } else {
      await doUpload(file);
    }
  };

  const doUpload = async (file: File) => {
    if (!user) return;
    setBusy(true);
    try {
      const compressed = await compressImage(file);
      const res = await uploadFile(bucket, user.id, compressed, prefix);
      await onUploaded(res);
      toast({ title: "Photo enregistrée !" });
      setPending(null);
    } catch (e: any) {
      toast({ title: "Erreur d'upload", description: e.message || "Réessayez.", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Button
        type="button"
        variant={variant}
        size={size}
        className={className}
        disabled={busy}
        onClick={() => inputRef.current?.click()}
      >
        {busy ? <Loader2 size={14} className="mr-2 animate-spin" /> : <Camera size={14} className="mr-2" />}
        {busy ? "Envoi..." : label}
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={e => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
          e.target.value = "";
        }}
      />

      {pending && (
        <div className="fixed inset-0 bg-foreground/60 z-50 flex items-center justify-center p-4" onClick={() => !busy && setPending(null)}>
          <div className="bg-card rounded-xl border border-border p-4 max-w-md w-full" onClick={e => e.stopPropagation()}>
            <p className="font-serif font-bold text-foreground mb-3">Prévisualisation</p>
            <img src={pending.preview} alt="prévisualisation" className="w-full max-h-[60vh] object-contain rounded-lg bg-muted" />
            <div className="flex gap-2 mt-4 justify-end">
              <Button variant="ghost" size="sm" disabled={busy} onClick={() => setPending(null)}>Annuler</Button>
              <Button size="sm" disabled={busy} className="bg-accent text-accent-foreground hover:bg-accent/90" onClick={() => doUpload(pending.file)}>
                {busy ? <Loader2 size={14} className="mr-2 animate-spin" /> : null}
                Valider et envoyer
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ImageUploadButton;
