import { motion } from "framer-motion";
import { CalendarDays, ExternalLink, MapPin, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SocialRow } from "@/components/SocialRow";
import { enterOnMount, EASE_OUT } from "@/lib/motion";

const highlights = [
  {
    title: "Backend systems",
    detail:
      "distributed systems & API design — FastAPI & Spring Boot microservices, auth/RBAC, caching, and operational reliability",
  },
  {
    title: "AI systems",
    detail:
      "agent harnesses, Pydantic AI, evals & guardrails, MCP, and RAG platforms built for production",
  },
  {
    title: "Data engineering platforms & infra",
    detail:
      "streaming & batch pipelines, lakehouse & warehousing, cloud infra (AWS/GCP, Kubernetes), and FinOps",
  },
];

/**
 * Portrait as a pinned photo: the cutout inside an organic frame, with a
 * handwritten note and a location label stuck to it (see docs/DESIGN.md §7).
 */
const Portrait = () => (
  <div className="relative mx-auto w-full max-w-[290px] sm:max-w-[360px]">
    {/* The frame clips the shoulders like a real crop, so the cutout needs no mask */}
    <div className="shape-blob relative aspect-[4/5] overflow-hidden shadow-portrait">
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(80% 55% at 50% 30%, hsl(var(--card) / 0.75), transparent 70%), linear-gradient(170deg, hsl(var(--accent)), hsl(var(--muted)) 55%, hsl(var(--tone-frontend-bg)))",
        }}
        aria-hidden="true"
      />
      <img
        src="/profile.webp"
        alt="Kuldeep Pal"
        width={800}
        height={1067}
        className="absolute left-1/2 top-[-6%] w-[112%] max-w-none -translate-x-1/2"
        // React 18 drops `fetchPriority` (and warns); only the lowercase spelling reaches the DOM
        {...{ fetchpriority: "high" }}
      />
    </div>

    <motion.span
      initial={{ opacity: 0, y: 8, rotate: -6 }}
      animate={{ opacity: 1, y: 0, rotate: -6 }}
      transition={{ duration: 0.4, ease: EASE_OUT, delay: 0.45 }}
      className="absolute -left-2 top-3 bg-tone-frontend-bg/90 px-3.5 py-1 font-hand text-xl leading-tight text-tone-frontend-fg shadow-soft sm:-left-5 sm:top-4 sm:px-4 sm:text-2xl"
    >
      backend is my craft
    </motion.span>

    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE_OUT, delay: 0.4 }}
      className="absolute -bottom-3 right-0 rotate-3 sm:-bottom-4 sm:-right-2"
    >
      <p className="flex items-center gap-1.5 rounded-md bg-card px-3.5 py-2 shadow-card">
        <MapPin className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
        <span className="text-[13px] font-semibold text-primary">Bengaluru, India</span>
      </p>
    </motion.div>

    <motion.a
      href="https://linkedin.com/in/kuldeep27396/recent-activity/articles/"
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE_OUT, delay: 0.5 }}
      className="absolute -left-2 bottom-[12%] -rotate-2 rounded-xl border border-border/70 bg-card px-3.5 py-2.5 shadow-card transition-shadow hover:shadow-lift sm:-left-8 sm:bottom-[17%] sm:-rotate-1"
    >
      <div className="flex items-center gap-2">
        <ExternalLink className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
        <div>
          <p className="text-xs font-semibold">Writing on LinkedIn &amp; Medium</p>
          <p className="text-xs text-muted-foreground">12k+ reads on software &amp; AI</p>
        </div>
      </div>
      <span className="sr-only">(opens in new tab)</span>
    </motion.a>
  </div>
);

export const Hero = () => {
  return (
    <section className="min-h-screen flex items-center py-16 sm:py-20 px-4 sm:px-6">
      <div className="mx-auto w-full max-w-6xl">
        {/* Three grid children in reading order: the pitch, the portrait, the proof. Phones stack
            them as they are, so the photo lands in the first screen; from lg the portrait owns the
            right column across both rows. */}
        <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:grid-rows-[auto_auto] lg:items-center lg:gap-x-16 lg:gap-y-0">
          <motion.div {...enterOnMount} className="space-y-7">
            <div className="flex max-w-full flex-wrap items-center gap-2">
              <div className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-tone-backend-bg px-2.5 py-1.5 sm:gap-2 sm:px-3.5">
                <span className="h-2 w-2 shrink-0 rounded-full bg-tone-backend-fg" aria-hidden="true" />
                {/* Each part stays whole, so a narrow screen wraps after the dot, never inside the
                    employer's name. Below 380px the label steps down one size and fits on one line. */}
                <span className="min-w-0 text-xs font-medium text-tone-backend-fg min-[380px]:text-[13px] sm:text-sm">
                  <span className="whitespace-nowrap">Senior Software Engineer ·</span>{" "}
                  <span className="whitespace-nowrap">Walmart Global Tech</span>
                </span>
              </div>
              {/* The one thing a recruiter arriving from LinkedIn should not have to look for. */}
              <div className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-tone-ai-bg px-2.5 py-1.5 sm:gap-2 sm:px-3.5">
                <span className="h-2 w-2 shrink-0 rounded-full bg-tone-ai-fg" aria-hidden="true" />
                <span className="min-w-0 text-xs font-medium text-tone-ai-fg min-[380px]:text-[13px] sm:text-sm">
                  Open to senior backend &amp; AI engineering roles
                </span>
              </div>
            </div>

            <div>
              <p className="font-hand text-3xl leading-none text-primary">hey, I&rsquo;m Kuldeep &mdash;</p>
              <h1 className="mt-2 text-display">Building production systems across backend, AI &amp; data.</h1>
            </div>

            <p className="text-measure text-base sm:text-lg text-muted-foreground leading-relaxed">
              I build production software where backend architecture, AI systems, and data infrastructure
              come together — with end-to-end ownership across APIs, agent harnesses, and data engineering platforms.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: EASE_OUT, delay: 0.2 }}
            className="relative flex justify-center lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:justify-end lg:pr-4"
          >
            <Portrait />
          </motion.div>

          {/* One entrance for the rest of the pitch: bullets, buttons and icons arrive together */}
          <motion.div
            {...enterOnMount}
            transition={{ ...enterOnMount.transition, delay: 0.15 }}
            className="space-y-7 lg:col-start-1 lg:row-start-2 lg:pt-7"
          >
            <ul className="space-y-3">
              {highlights.map((item) => (
                <li key={item.title} className="flex items-start gap-3 text-sm sm:text-base">
                  <span className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                  <span className="text-muted-foreground">
                    <span className="font-medium text-foreground">{item.title}</span> — {item.detail}
                  </span>
                </li>
              ))}
            </ul>

            <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 pt-1">
              <Button size="lg" className="w-full sm:w-auto justify-center gap-2" asChild>
                <a href="#contact">
                  <Send className="w-4 h-4" aria-hidden="true" />
                  Get in Touch
                </a>
              </Button>
              <Button size="lg" variant="outline" className="w-full sm:w-auto justify-center gap-2" asChild>
                <a href="https://cal.com/kuldeep.pal/meet-kuldeep" target="_blank" rel="noopener noreferrer">
                  <CalendarDays className="w-4 h-4" aria-hidden="true" />
                  Book a Call
                  <span className="sr-only">(opens in new tab)</span>
                </a>
              </Button>
            </div>

            <SocialRow className="pt-1" />
          </motion.div>
        </div>
      </div>
    </section>
  );
};
