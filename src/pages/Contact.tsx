import { useState } from "react";
import { Mail, Send } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import Seo from "@/components/Seo";

const Contact = () => {
  const { toast } = useToast();
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  const email = "avotretable.chefadomicile@gmail.com";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Contact depuis le site — ${form.name}`);
    const body = encodeURIComponent(`Nom : ${form.name}\nEmail : ${form.email}\n\n${form.message}`);
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
    toast({ title: "Redirection vers votre messagerie…" });
  };

  return (
    <div className="min-h-screen bg-background">
      <Seo
        title="Contact — À Votre Table"
        description="Une question sur une réservation, un événement ou un partenariat ? Contactez l’équipe À Votre Table, chefs privés à domicile à Paris et en Île-de-France."
        path="/contact"
      />
      <Navbar />
      <main className="pt-24 pb-20">
        <div className="container mx-auto px-6 lg:px-12 max-w-2xl">
          <p className="eyebrow text-center mb-4">Contact</p>
          <h1 className="text-4xl lg:text-5xl font-serif font-medium text-foreground tracking-tight text-center">
            Contactez-nous
          </h1>
          <p className="mt-4 text-center text-muted-foreground">
            Une question, une demande particulière ? Écrivez-nous.
          </p>

          <div className="mt-8 flex items-center justify-center gap-2 text-accent">
            <Mail size={18} />
            <a href={`mailto:${email}`} className="inline-flex items-center min-h-[44px] text-sm font-medium underline underline-offset-4 hover:text-foreground transition-colors">
              {email}
            </a>
          </div>

          <form onSubmit={handleSubmit} className="mt-12 space-y-6 bg-card rounded-2xl border border-border/70 shadow-soft p-6 sm:p-8">
            <div className="space-y-2">
              <Label htmlFor="name">Nom</Label>
              <Input
                id="name"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Votre nom"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="votre@email.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="message">Message</Label>
              <Textarea
                id="message"
                required
                rows={6}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Décrivez votre demande…"
              />
            </div>
            <Button type="submit" className="w-full gap-2 h-12 rounded-full bg-accent text-accent-foreground hover:bg-primary">
              <Send size={16} />
              Envoyer
            </Button>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Contact;
