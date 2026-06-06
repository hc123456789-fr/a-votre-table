import { useEffect, useState } from "react";
import { getSignedUrl } from "@/lib/uploads";
import { ImageIcon } from "lucide-react";

interface SignedImageProps {
  bucket: string;
  path: string | null | undefined;
  alt?: string;
  className?: string;
  fallback?: React.ReactNode;
}

/**
 * Renders an image from a private Supabase Storage bucket using a signed URL.
 * If `path` is a full http(s) URL, displays it directly.
 */
const SignedImage = ({ bucket, path, alt = "", className, fallback }: SignedImageProps) => {
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    if (!path) {
      setUrl(null);
      setLoading(false);
      return;
    }
    if (/^https?:\/\//i.test(path)) {
      setUrl(path);
      setLoading(false);
      return;
    }
    setLoading(true);
    getSignedUrl(bucket, path, 3600).then(signed => {
      if (active) {
        setUrl(signed);
        setLoading(false);
      }
    });
    return () => { active = false; };
  }, [bucket, path]);

  if (!path || (!loading && !url)) {
    return (
      <div className={className} role="img" aria-label={alt}>
        {fallback ?? (
          <div className="w-full h-full flex items-center justify-center bg-muted text-muted-foreground/40">
            <ImageIcon size={20} />
          </div>
        )}
      </div>
    );
  }
  if (loading) {
    return <div className={`${className} bg-muted animate-pulse`} />;
  }
  return <img src={url!} alt={alt} className={className} loading="lazy" />;
};

export default SignedImage;
