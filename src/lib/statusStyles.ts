/** Shared status labels + semantic tones for bookings and applications (display only). */
export type StatusTone = "pending" | "info" | "success" | "danger" | "neutral";

export const statusToneClass: Record<StatusTone, string> = {
  pending: "bg-status-pending/15 text-status-pending-foreground border-status-pending/30",
  info: "bg-secondary text-foreground border-border",
  success: "bg-status-success/12 text-status-success border-status-success/25",
  danger: "bg-destructive/10 text-destructive border-destructive/25",
  neutral: "bg-muted text-muted-foreground border-border",
};

export const bookingStatus: Record<string, { label: string; tone: StatusTone }> = {
  pending: { label: "En attente de réponse", tone: "pending" },
  accepted: { label: "Acceptée", tone: "info" },
  declined: { label: "Refusée", tone: "danger" },
  paid: { label: "Confirmée", tone: "success" },
  completed: { label: "Terminée", tone: "neutral" },
  cancelled: { label: "Annulée", tone: "neutral" },
  refunded: { label: "Remboursée", tone: "neutral" },
};

export const applicationStatus: Record<string, { label: string; tone: StatusTone }> = {
  pending: { label: "Envoyée", tone: "pending" },
  shortlisted: { label: "Présélectionnée", tone: "info" },
  accepted: { label: "Acceptée", tone: "success" },
  declined: { label: "Refusée", tone: "danger" },
  withdrawn: { label: "Retirée", tone: "neutral" },
};

/** Legacy shape used by dashboards: { label, color } */
export const toLegacyMap = (m: Record<string, { label: string; tone: StatusTone }>) =>
  Object.fromEntries(
    Object.entries(m).map(([k, v]) => [k, { label: v.label, color: `border ${statusToneClass[v.tone]}` }])
  ) as Record<string, { label: string; color: string }>;
