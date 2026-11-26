import { useEffect, useState } from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { supabase } from "@/integrations/supabase/client";
import { Calendar } from "@/components/ui/calendar";
import { useToast } from "@/hooks/use-toast";

interface Props {
  chefId: string;
  onCountChange?: (count: number) => void;
}

const toKey = (d: Date) => format(d, "yyyy-MM-dd");
const fromKey = (k: string) => new Date(`${k}T12:00:00`);

/** Chef picks the dates they are available; each click saves immediately. */
const ChefAvailabilityManager = ({ chefId, onCountChange }: Props) => {
  const { toast } = useToast();
  const [dates, setDates] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  useEffect(() => {
    supabase
      .from("chef_availability")
      .select("date")
      .eq("chef_id", chefId)
      .eq("available", true)
      .gte("date", toKey(today))
      .then(({ data }) => setDates((data || []).map(r => r.date)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chefId]);

  useEffect(() => { onCountChange?.(dates.length); }, [dates, onCountChange]);

  const toggle = async (day: Date | undefined) => {
    if (!day || saving) return;
    const key = toKey(day);
    const isOn = dates.includes(key);
    setSaving(true);
    const { error } = isOn
      ? await supabase.from("chef_availability").delete().eq("chef_id", chefId).eq("date", key)
      : await supabase.from("chef_availability").insert({ chef_id: chefId, date: key, available: true });
    setSaving(false);
    if (error) {
      toast({ variant: "destructive", title: "Enregistrement impossible", description: "Réessayez dans un instant." });
      return;
    }
    setDates(cur => (isOn ? cur.filter(d => d !== key) : [...cur, key]));
  };

  const sorted = [...dates].sort();

  return (
    <div className="grid gap-6 md:grid-cols-[auto_1fr]">
      <Calendar
        mode="multiple"
        locale={fr}
        selected={dates.map(fromKey)}
        onDayClick={toggle}
        disabled={{ before: today }}
        className="rounded-2xl border border-border/70 bg-card pointer-events-auto"
      />
      <div className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Touchez une date pour l’ouvrir aux réservations, touchez-la à nouveau pour la retirer. Chaque modification est enregistrée aussitôt.
        </p>
        {sorted.length === 0 ? (
          <p className="text-sm font-medium text-foreground">Aucune date ouverte pour le moment.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {sorted.slice(0, 12).map(k => (
              <span key={k} className="rounded-full bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
                {format(fromKey(k), "EEE d MMM", { locale: fr })}
              </span>
            ))}
            {sorted.length > 12 && <span className="text-xs text-muted-foreground">+ {sorted.length - 12} autres</span>}
          </div>
        )}
      </div>
    </div>
  );
};

export default ChefAvailabilityManager;
