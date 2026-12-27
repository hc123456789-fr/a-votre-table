import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.25.76";
import { serviceClient } from "../_shared/auth.ts";

const RECIPIENT = "avotretable.chefadomicile@gmail.com";
/** Above this many requests in one hour, requests are still stored but no longer emailed. */
const MAX_EMAILS_PER_HOUR = 30;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const text = (max: number, min = 1) => z.string().trim().min(min).max(max);
const optional = (max: number) => z.string().trim().max(max).optional().transform((v) => v || null);
const optionalNumber = (max: number) =>
  z.union([z.literal(""), z.coerce.number().min(0).max(max)]).optional().transform((v) => (v === "" || v === undefined ? null : v));
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const contact = {
  nom: text(120, 2),
  email: z.string().trim().toLowerCase().email().max(255),
  message: optional(2000),
  consentement: z.literal("oui"),
};
const event = {
  ...contact,
  occasion: text(100),
  ville: text(100, 2),
  date: z.union([z.literal(""), day]).optional().transform((v) => v || null),
  nombre: z.coerce.number().int().min(1).max(500),
  budget: optionalNumber(100000),
  allergies: optional(1000),
  telephone: text(30, 6),
};
const schema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("particulier"), ...event }),
  z.object({ type: z.literal("entreprise"), ...event, entreprise: text(160) }),
  z.object({
    type: z.literal("extra"), ...contact, poste: text(60), nombre: z.coerce.number().int().min(1).max(50), date: day,
    heure: optional(5), duree: z.coerce.number().min(1).max(24), ville: text(100, 2), formule: text(60),
    remuneration: optionalNumber(500), entreprise: optional(160), telephone: text(30, 6),
  }),
  z.object({ type: z.literal("contact"), ...contact, occasion: text(100), message: text(2000), telephone: optional(30) }),
  z.object({
    type: z.literal("candidature"), ...contact, metiers: text(200), disponibilites: text(200), experience: text(60),
    ville: text(100, 2), telephone: text(30, 6),
  }),
]);
type Demande = z.output<typeof schema>;

const toRow = (d: Demande) => {
  const base = { type_demande: d.type, nom: d.nom, email: d.email, telephone: d.telephone, message: d.message, consentement: true };
  if (d.type === "contact") return { ...base, occasion: d.occasion };
  if (d.type === "candidature") {
    // Stored as a contact row: the table only knows four types. The admin page recognises it by this prefix.
    const details = { "Métiers": d.metiers, "Disponibilités": d.disponibilites, "Expérience": d.experience };
    return { ...base, type_demande: "contact" as const, occasion: "Candidature d’extra", ville_ou_code_postal: d.ville, details };
  }
  if (d.type === "extra") {
    const details = Object.fromEntries(Object.entries({
      "Nombre d’extras": d.nombre, "Heure de début": d.heure, "Durée": `${d.duree} h`,
      "Rémunération": d.remuneration && `${d.remuneration} €/heure`, "Formule": d.formule,
    }).filter(([, v]) => v));
    return { ...base, occasion: `Extra : ${d.poste}`, ville_ou_code_postal: d.ville, date_souhaitee: d.date, entreprise: d.entreprise, details };
  }
  return {
    ...base, occasion: d.occasion, ville_ou_code_postal: d.ville, date_souhaitee: d.date, nombre_convives: d.nombre,
    budget_indicatif: d.budget, allergies: d.allergies, entreprise: d.type === "entreprise" ? d.entreprise : null,
  };
};
type Row = ReturnType<typeof toRow> & Record<string, unknown>;

const b64 = (s: string) => {
  let bin = "";
  for (const byte of new TextEncoder().encode(s)) bin += String.fromCharCode(byte);
  return btoa(bin);
};
/** Header-safe text: no line breaks, encoded in chunks as RFC 2047 requires. */
const header = (s: string) =>
  (s.replace(/[\r\n]+/g, " ").match(/.{1,20}/gu) ?? []).map((part) => `=?UTF-8?B?${b64(part)}?=`).join("\r\n ");

const emailBody = (r: Row) => {
  const lines: [string, unknown][] = [
    ["Demande", r.occasion], ["Nom", r.nom], ["Entreprise", r.entreprise], ["E-mail", r.email], ["Téléphone", r.telephone],
    ["Lieu", r.ville_ou_code_postal], ["Date", r.date_souhaitee], ["Convives", r.nombre_convives],
    ["Budget par personne", r.budget_indicatif != null ? `${r.budget_indicatif} €` : null],
    ...Object.entries((r.details as Record<string, unknown>) ?? {}),
    ["Allergies ou régimes", r.allergies ? "renseignés, à lire dans l’administration du site" : null],
  ];
  return `${lines.filter(([, v]) => v != null && v !== "").map(([k, v]) => `${k} : ${v}`).join("\n")}\n\n${r.message ?? ""}\n\nRépondez à cet e-mail pour écrire directement à la personne.`;
};

/** Sends through the Gmail account connected in Lovable. Returns false when it is not connected yet. */
const sendEmail = async (r: Row): Promise<boolean> => {
  const lovableKey = Deno.env.get("LOVABLE_API_KEY");
  const gmailKey = Deno.env.get("GOOGLE_MAIL_API_KEY");
  if (!lovableKey || !gmailKey) return false;
  const subject = [r.occasion.startsWith("Candidature") ? null : "Nouvelle demande", r.occasion, r.ville_ou_code_postal].filter(Boolean).join(" · ");
  const mime = [
    `To: ${RECIPIENT}`, `Reply-To: ${r.email}`, `Subject: ${header(subject)}`, "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8", "Content-Transfer-Encoding: base64", "",
    b64(emailBody(r)).replace(/.{76}/g, "$&\r\n"),
  ].join("\r\n");
  const res = await fetch("https://connector-gateway.lovable.dev/google_mail/gmail/v1/users/me/messages/send", {
    method: "POST",
    headers: { Authorization: `Bearer ${lovableKey}`, "X-Connection-Api-Key": gmailKey, "Content-Type": "application/json" },
    body: JSON.stringify({ raw: b64(mime).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") }),
  });
  if (!res.ok) throw new Error(`Gmail ${res.status}`);
  return true;
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const body = await req.json().catch(() => null);
  // Hidden field filled: a robot. Same answer as a person gets, nothing stored.
  if (typeof body?.website === "string" && body.website.trim()) return json({ ok: true });
  const parsed = schema.safeParse(body);
  if (!parsed.success) return json({ error: "Champs invalides", fields: parsed.error.flatten().fieldErrors }, 400);

  const db = serviceClient();
  const row = toRow(parsed.data) as Row;
  const { error } = await db.from("project_requests").insert(row);
  if (error) {
    console.error("request insert failed", error.message);
    return json({ error: "Enregistrement impossible" }, 500);
  }

  // The request is stored: an email problem must never make the form fail.
  try {
    const since = new Date(Date.now() - 3_600_000).toISOString();
    const { count } = await db.from("project_requests").select("id", { count: "exact", head: true }).gte("created_at", since);
    if ((count ?? 0) > MAX_EMAILS_PER_HOUR) console.warn("email skipped: hourly limit reached");
    else if (!(await sendEmail(row))) console.warn("email skipped: Gmail is not connected");
  } catch (e) {
    console.error("email failed", e instanceof Error ? e.message : "unknown");
  }
  return json({ ok: true });
});
