import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import {
  PROJECT_OCCASIONS, ProjectRequestInput, ProjectRequestValues, isSpamSubmission,
  projectRequestSchema, toProjectRequestRow,
} from "@/lib/projectRequest";
import Seo from "@/components/Seo";

const FieldError = ({ message }: { message?: string }) =>
  message ? <p className="text-xs text-destructive" role="alert">{message}</p> : null;

const ProjectRequest = () => {
  const { toast } = useToast();
  const [sent, setSent] = useState(false);
  const today = new Date().toISOString().split("T")[0];

  const { register, handleSubmit, control, formState: { errors } } = useForm<ProjectRequestInput, unknown, ProjectRequestValues>({
    resolver: zodResolver(projectRequestSchema),
    defaultValues: {
      occasion: "", ville_ou_code_postal: "", date_souhaitee: "", nombre_convives: 6,
      budget_indicatif: "", allergies: "", message: "", nom: "", email: "", telephone: "",
      consentement: false as unknown as true, website: "",
    },
  });

  const submit = useMutation({
    mutationFn: async (values: ProjectRequestValues) => {
      if (isSpamSubmission(values)) return; // bots get the same confirmation, nothing is stored
      const { error } = await supabase.from("project_requests").insert(toProjectRequestRow(values));
      if (error) throw error;
    },
    onSuccess: () => { setSent(true); window.scrollTo({ top: 0 }); },
    onError: () => toast({ variant: "destructive", title: "Envoi impossible", description: "Vérifiez les champs puis réessayez." }),
  });

  return (
    <div className="min-h-screen bg-background">
      <Seo
        title="Projet sur mesure — Trouvez votre chef à domicile | À Votre Table"
        description="Décrivez votre projet (occasion, date, convives, budget) : nous revenons vers vous sous 24 h avec 2 à 3 chefs adaptés, à Paris et en Île-de-France."
        path="/projet-sur-mesure"
      />
      <Navbar />
      <main className="pt-24 pb-20">
        <div className="container mx-auto px-6 lg:px-12 max-w-2xl">
          {sent ? (
            <div className="text-center space-y-4 py-16 animate-fade-in">
              <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mx-auto">
                <Check className="w-8 h-8 text-accent" aria-hidden="true" />
              </div>
              <h1 className="font-serif text-3xl font-medium text-foreground">Demande bien reçue</h1>
              <p className="text-muted-foreground">Nous revenons vers vous sous 24 h avec 2 à 3 chefs.</p>
              <Link to="/chefs" className="btn-outline-olive inline-flex items-center px-6 py-3 rounded-full text-sm font-semibold mt-4 min-h-[44px]">
                Parcourir les chefs
              </Link>
            </div>
          ) : (
            <>
              <p className="eyebrow mb-3">Projet sur mesure</p>
              <h1 className="font-serif text-3xl lg:text-4xl font-medium text-foreground tracking-tight">
                Décrivez votre projet, nous vous proposons des chefs
              </h1>
              <p className="mt-3 text-muted-foreground">
                Vous n'avez pas trouvé le chef idéal ou vous préférez être conseillé ? Quelques informations suffisent.
              </p>

              <form onSubmit={handleSubmit(v => submit.mutate(v))} noValidate className="mt-10 bg-card rounded-2xl border border-border/70 shadow-soft p-6 lg:p-8 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="pr-occasion">Occasion</Label>
                    <Controller
                      control={control}
                      name="occasion"
                      render={({ field }) => (
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger id="pr-occasion" aria-invalid={!!errors.occasion}><SelectValue placeholder="Choisir" /></SelectTrigger>
                          <SelectContent>{PROJECT_OCCASIONS.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
                        </Select>
                      )}
                    />
                    <FieldError message={errors.occasion?.message} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pr-ville">Ville ou code postal</Label>
                    <Input id="pr-ville" maxLength={100} {...register("ville_ou_code_postal")} />
                    <FieldError message={errors.ville_ou_code_postal?.message} />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="pr-date">Date souhaitée <span className="text-muted-foreground font-normal">(facultatif)</span></Label>
                    <Input id="pr-date" type="date" min={today} {...register("date_souhaitee")} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pr-convives">Nombre de convives</Label>
                    <Input id="pr-convives" type="number" min={1} max={500} {...register("nombre_convives")} />
                    <FieldError message={errors.nombre_convives?.message} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pr-budget">Budget indicatif <span className="text-muted-foreground font-normal">(€/pers., facultatif)</span></Label>
                    <Input id="pr-budget" type="number" min={0} step={5} {...register("budget_indicatif")} />
                    <FieldError message={errors.budget_indicatif?.message as string | undefined} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="pr-allergies">Allergies ou régimes alimentaires</Label>
                  <Textarea id="pr-allergies" maxLength={1000} placeholder="Gluten, fruits à coque, végétarien..." {...register("allergies")} />
                  <FieldError message={errors.allergies?.message} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="pr-message">Votre projet</Label>
                  <Textarea id="pr-message" maxLength={2000} rows={5} placeholder="Ambiance, type de cuisine, service souhaité..." {...register("message")} />
                  <FieldError message={errors.message?.message} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-border">
                  <div className="space-y-2 sm:col-span-2 pt-4">
                    <Label htmlFor="pr-nom">Nom</Label>
                    <Input id="pr-nom" autoComplete="name" maxLength={120} {...register("nom")} />
                    <FieldError message={errors.nom?.message} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pr-email">E-mail</Label>
                    <Input id="pr-email" type="email" autoComplete="email" maxLength={255} {...register("email")} />
                    <FieldError message={errors.email?.message} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pr-tel">Téléphone</Label>
                    <Input id="pr-tel" type="tel" autoComplete="tel" maxLength={30} placeholder="+33 6 12 34 56 78" {...register("telephone")} />
                    <FieldError message={errors.telephone?.message} />
                  </div>
                </div>

                {/* Honeypot: invisible to people, bots tend to fill it */}
                <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
                  <label htmlFor="pr-website">Site web</label>
                  <input id="pr-website" type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
                </div>

                <div className="space-y-2">
                  <Controller
                    control={control}
                    name="consentement"
                    render={({ field }) => (
                      <div className="flex items-start gap-3">
                        <Checkbox id="pr-consent" checked={field.value === true} onCheckedChange={v => field.onChange(v === true)} className="mt-0.5" />
                        <Label htmlFor="pr-consent" className="text-sm font-normal leading-relaxed text-muted-foreground">
                          J'accepte que À Votre Table utilise ces informations pour me recontacter et me proposer des chefs.
                          Voir la <Link to="/confidentialite" className="underline text-foreground">politique de confidentialité</Link>.
                        </Label>
                      </div>
                    )}
                  />
                  <FieldError message={errors.consentement?.message} />
                </div>

                <Button type="submit" disabled={submit.isPending} className="btn-brand-olive rounded-full w-full min-h-[44px]">
                  {submit.isPending ? "Envoi..." : "Envoyer ma demande"}
                </Button>
              </form>
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ProjectRequest;
