import { useRef, useState } from "react";
import { FileUp, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { uploadFile, validatePdfFile, UploadResult } from "@/lib/uploads";

interface PdfUploadButtonProps {
  bucket: string;
  prefix?: string;
  onUploaded: (result: UploadResult) => void | Promise<void>;
  label?: string;
  className?: string;
}

const PdfUploadButton = ({ bucket, prefix = "doc", onUploaded, label = "Téléverser un PDF", className }: PdfUploadButtonProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const handleFile = async (file: File) => {
    const err = validatePdfFile(file);
    if (err) {
      toast({ title: "Fichier invalide", description: err, variant: "destructive" });
      return;
    }
    if (!user) return;
    setBusy(true);
    try {
      const res = await uploadFile(bucket, user.id, file, prefix);
      await onUploaded(res);
      toast({ title: "PDF enregistré !" });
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
        variant="outline"
        size="sm"
        className={className}
        disabled={busy}
        onClick={() => inputRef.current?.click()}
      >
        {busy ? <Loader2 size={14} className="mr-2 animate-spin" /> : <FileUp size={14} className="mr-2" />}
        {busy ? "Envoi..." : label}
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={e => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
          e.target.value = "";
        }}
      />
    </>
  );
};

export default PdfUploadButton;
