import { motion } from "framer-motion";
import { Brain, Database, ExternalLink, Lightbulb, Medal, Server, Target, TrendingUp, Trophy, Users, Zap, type LucideIcon } from "lucide-react";
import { Layout, PageHeader } from "@/components/layout/Layout";
import { PageMeta } from "@/components/PageMeta";
import { awards, certifications, domainOf, issuerLogo, type Certification, type CredentialDomain } from "@/data/certificates";
import { revealSection } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** Per-award icon + tone so the cards don't read as five clones. */
const awardVisuals: Record<string, { icon: LucideIcon; tone: string }> = {
  "Top 5 — Global Tech Hackathon": { icon: Trophy, tone: "bg-tone-cloud-bg text-tone-cloud-fg" },
  "Engineering Innovation Award": { icon: Lightbulb, tone: "bg-tone-ai-bg text-tone-ai-fg" },
  "Hackathon — 2× Bronze Medalist (Top 13%)": { icon: Medal, tone: "bg-tone-frontend-bg text-tone-frontend-fg" },
  "L3 to L4 Career Promotion": { icon: TrendingUp, tone: "bg-tone-backend-bg text-tone-backend-fg" },
  "2× Bravo Award — Excellence in Execution": { icon: Zap, tone: "bg-tone-data-bg text-tone-data-fg" },
  "Walmart Impact Award": { icon: Target, tone: "bg-tone-craft-bg text-tone-craft-fg" },
};

const AWARDS_PER_ROW = 3;
/** Where the last row of award cards starts. */
const lastAwardRowStart = awards.length - ((awards.length - 1) % AWARDS_PER_ROW + 1);
const lastRowCount = awards.length - lastAwardRowStart;
/** Six grid tracks make three cards a row. The cards of the last row are widened to share it, so
    five awards read as three and two, not three, two and an empty cell. */
const LAST_ROW_SPAN: Record<number, string> = { 1: "xl:col-span-6", 2: "xl:col-span-3", 3: "xl:col-span-2" };

const AwardCard = ({ award, className }: { award: Certification; className?: string }) => {
  const visual = awardVisuals[award.title] ?? { icon: Lightbulb, tone: "bg-tone-ai-bg text-tone-ai-fg" };
  const logo = issuerLogo(award);

  return (
    <article className={cn("flex flex-col rounded-xl bg-card p-5 shadow-soft", className)}>
      <div className="flex items-start justify-between gap-3">
        <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${visual.tone}`}>
          <visual.icon className="h-5 w-5" aria-hidden="true" />
        </span>
        {logo ? (
          <img src={logo.src} alt="" className="h-4 w-auto max-w-[72px] object-contain" loading="lazy" />
        ) : null}
      </div>

      <h3 className="mt-3.5 text-lg font-semibold leading-snug">{award.title}</h3>
      {award.note ? (
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{award.note}</p>
      ) : null}

      <div className="mt-auto flex items-center justify-between pt-3.5">
        <span className="tnum text-xs text-muted-foreground">{award.issued}</span>
        {award.credentialUrl ? (
          <a
            href={award.credentialUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Verify ${award.title} (opens in new tab)`}
            className="-my-1.5 inline-flex items-center gap-1 py-3.5 text-xs font-medium text-primary hover:underline"
          >
            Verify
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        ) : null}
      </div>
    </article>
  );
};

/** Domain sections: fixed order, tones matched to Skills/bento. */
const domainSections: Array<{ id: CredentialDomain; label: string; icon: LucideIcon; tone: string }> = [
  { id: "Backend", label: "Backend Engineering", icon: Server, tone: "bg-tone-backend-bg text-tone-backend-fg" },
  { id: "AI & ML", label: "AI & Machine Learning", icon: Brain, tone: "bg-tone-ai-bg text-tone-ai-fg" },
  { id: "Data", label: "Data Engineering Platforms & Infra", icon: Database, tone: "bg-tone-data-bg text-tone-data-fg" },
  { id: "Professional", label: "Professional & Craft", icon: Users, tone: "bg-tone-craft-bg text-tone-craft-fg" },
];

const ledgerSections = domainSections
  .map((section) => ({
    ...section,
    items: certifications.filter((cert) => domainOf(cert) === section.id),
  }))
  .filter((section) => section.items.length > 0);

const LedgerRow = ({ cert }: { cert: Certification }) => {
  const logo = issuerLogo(cert);
  const undated = cert.issued.toLowerCase().includes("not");

  return (
  <div className="grid grid-cols-1 gap-x-5 gap-y-1.5 border-b border-border/50 px-4 py-4 transition-colors last:border-b-0 hover:bg-accent/25 sm:grid-cols-[5.5rem_minmax(0,1fr)] sm:items-start sm:px-6">
    <p className="tnum leading-tight text-muted-foreground sm:pt-0.5">
      {undated ? (
        <span className="block text-[13px] font-medium">—</span>
      ) : (
        <>
          <span className="block text-[13px] font-medium">{cert.issued.split(" ")[0]}</span>
          <span className="block text-sm font-semibold">{cert.issued.split(" ")[1] ?? ""}</span>
        </>
      )}
    </p>

    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <p className="text-[15px] font-medium leading-snug text-balance">{cert.title}</p>
        {cert.credentialUrl ? (
          <a
            href={cert.credentialUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Verify ${cert.title} (opens in new tab)`}
            className="-my-1.5 inline-flex items-center gap-1 py-3.5 text-xs font-medium text-primary hover:underline"
          >
            Verify
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        ) : null}
      </div>

      {cert.note ? (
        <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{cert.note}</p>
      ) : null}

      <div className="mt-1.5 flex min-w-0 items-center gap-2">
        {logo ? (
          <span
            className={
              logo.wordmark
                ? "flex h-6 shrink-0 items-center justify-center rounded-md bg-muted px-1.5"
                : "flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-muted"
            }
          >
            <img src={logo.src} alt="" className={logo.wordmark ? "h-3 w-auto object-contain" : "h-3.5 w-auto max-w-[52px] object-contain"} loading="lazy" />
          </span>
        ) : null}
        {logo?.wordmark ? null : <span className="truncate text-[13px]">{cert.issuer}</span>}
        {cert.expires ? (
          <span className="tnum text-xs text-muted-foreground">· valid to {cert.expires}</span>
        ) : null}
      </div>
    </div>
  </div>
  );
};

const Credentials = () => {
  return (
    <Layout>
      <PageMeta
        title="Awards & Certifications"
        description="Walmart awards, hackathon medals and professional certifications earned by Kuldeep Pal, grouped by what they prove."
        path="/certificates"
      />
      <div className="px-4 sm:px-6">
        <div className="mx-auto w-full max-w-6xl">
          <PageHeader
            backLink
            title="Awards & Credentials"
            lede="Walmart awards and achievements, hackathon medals, and professional certifications — grouped by what they prove."
          />

          {/* Awards — hero cards. Each block arrives whole; the cards inside never stagger */}
          <motion.section {...revealSection} aria-label="Awards and achievements">
            <div className="mb-4 flex items-baseline gap-3">
              <h2 className="text-xl font-semibold sm:text-2xl">Awards &amp; Achievements</h2>
              <span className="tnum text-xs leading-relaxed text-muted-foreground">
                {awards.length} across Walmart Global Tech &amp; HackerRank
              </span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
              {awards.map((award, index) => (
                <AwardCard
                  key={award.title}
                  award={award}
                  className={index >= lastAwardRowStart ? LAST_ROW_SPAN[lastRowCount] : "xl:col-span-2"}
                />
              ))}
            </div>
          </motion.section>

          {/* Certifications — compact ledger */}
          <motion.section {...revealSection} aria-label="Certifications">
            <div className="mb-4 mt-10 flex items-baseline gap-3 sm:mt-14">
              <h2 className="text-xl font-semibold sm:text-2xl">Certifications</h2>
              <span className="tnum text-xs text-muted-foreground">
                {certifications.length} credentials
              </span>
            </div>

            <div className="overflow-hidden rounded-xl bg-card shadow-soft">
              {ledgerSections.map(({ id, label, icon: Icon, tone, items }) => (
                <section key={id} aria-label={label}>
                  <div className="flex items-center gap-2.5 border-y border-border/50 bg-accent/25 px-4 py-2 sm:px-6">
                    <span className={`flex h-6 w-6 items-center justify-center rounded-md ${tone}`}>
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-semibold">{label}</span>
                    <span className="tnum text-xs text-muted-foreground">
                      {items.length} credential{items.length > 1 ? "s" : ""}
                    </span>
                  </div>
                  {items.map((cert) => (
                    <LedgerRow key={`${cert.title}-${cert.issued}`} cert={cert} />
                  ))}
                </section>
              ))}
            </div>

            <p className="tnum mt-4 text-xs text-muted-foreground">
              {awards.length} awards · {certifications.length} certifications
            </p>
          </motion.section>
        </div>
      </div>
    </Layout>
  );
};

export default Credentials;
