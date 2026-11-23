import type { ReactNode } from "react";

interface ProfileSectionProps {
  id?: string;
  title: string;
  description?: string;
  children: ReactNode;
}

const ProfileSection = ({ id, title, description, children }: ProfileSectionProps) => (
  <section id={id} className="scroll-mt-28 rounded-lg border border-border bg-card p-5 shadow-soft sm:p-7">
    <div className="mb-6 border-b border-border pb-4">
      <h2 className="font-serif text-xl font-medium text-foreground">{title}</h2>
      {description && <p className="mt-1 text-sm leading-6 text-muted-foreground">{description}</p>}
    </div>
    {children}
  </section>
);

export default ProfileSection;