import { z } from "zod";

/** Status values stored in project_requests.statut, with their display labels. */
export const PROJECT_REQUEST_STATUSES = [
  { value: "nouveau", label: "Nouveau" },
  { value: "contacte", label: "Contacté" },
  { value: "converti", label: "Converti" },
  { value: "clos", label: "Clos" },
] as const;

export type ProjectRequestStatus = (typeof PROJECT_REQUEST_STATUSES)[number]["value"];

export const PROJECT_OCCASIONS = [
  "Dîner entre amis", "Anniversaire", "Dîner romantique", "Fête de famille",
  "Événement d'entreprise", "Mariage ou réception", "Autre",
];

const optionalText = (max: number) =>
  z.string().trim().max(max, { message: `${max} caractères maximum` }).optional().or(z.literal(""));

/** Mirrors the database constraints so visitors see errors before sending. */
export const projectRequestSchema = z.object({
  occasion: z.string().trim().min(1, { message: "Choisissez une occasion" }).max(100),
  ville_ou_code_postal: z.string().trim().min(2, { message: "Indiquez une ville ou un code postal" }).max(100),
  date_souhaitee: z.string().optional().or(z.literal("")),
  nombre_convives: z.coerce.number({ invalid_type_error: "Indiquez un nombre" }).int().min(1, { message: "Au moins 1 convive" }).max(500, { message: "500 convives maximum" }),
  budget_indicatif: z.union([z.literal(""), z.coerce.number().min(0).max(100000)]).optional(),
  allergies: optionalText(1000),
  message: optionalText(2000),
  nom: z.string().trim().min(2, { message: "Indiquez votre nom" }).max(120),
  email: z.string().trim().email({ message: "Adresse e-mail invalide" }).max(255),
  telephone: z.string().trim().min(6, { message: "Indiquez un numéro de téléphone" }).max(30),
  consentement: z.literal(true, { errorMap: () => ({ message: "Votre accord est nécessaire pour traiter la demande" }) }),
  /** Honeypot: hidden from people, filled only by bots. */
  website: z.string().optional(),
});

export type ProjectRequestInput = z.input<typeof projectRequestSchema>;
export type ProjectRequestValues = z.output<typeof projectRequestSchema>;

/** True when the hidden honeypot field was filled: drop the submission silently. */
export const isSpamSubmission = (values: { website?: string }) => Boolean(values.website && values.website.trim());

const orNull = (v: string | undefined) => (v && v.trim() ? v.trim() : null);

/** Row sent to project_requests; only columns visitors may insert. */
export const toProjectRequestRow = (v: ProjectRequestValues) => ({
  occasion: v.occasion,
  ville_ou_code_postal: v.ville_ou_code_postal,
  date_souhaitee: orNull(v.date_souhaitee),
  nombre_convives: v.nombre_convives,
  budget_indicatif: v.budget_indicatif === "" || v.budget_indicatif === undefined ? null : v.budget_indicatif,
  allergies: orNull(v.allergies),
  message: orNull(v.message),
  nom: v.nom,
  email: v.email.toLowerCase(),
  telephone: v.telephone,
  consentement: true as const,
});
