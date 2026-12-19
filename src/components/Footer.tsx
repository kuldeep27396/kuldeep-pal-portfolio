import { motion } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import { CalendarDays, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SocialRow } from "@/components/SocialRow";
import { fadeInUp } from "@/lib/motion";

/** Tim O'Reilly — shown as a closing motto on the home page only. */
const quote = {
  text: "Create more value than you capture.",
  author: "Tim O’Reilly",
};

/**
 * Closing band for inner pages: every page ends with a next step, and contact
 * is one click away without scrolling back home (docs/DESIGN.md §7).
 * Deep slate-teal, so terracotta stays on the one button that matters.
 */
const ContactCta = () => (
  <motion.div
    {...fadeInUp}
    className="rounded-2xl bg-secondary px-6 py-8 text-secondary-foreground shadow-card sm:px-10 sm:py-10"
  >
    <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between sm:gap-10">
      <div>
        <p className="font-hand text-2xl leading-none text-accent sm:text-3xl">say hello</p>
        <h2 className="mt-1.5 text-2xl font-semibold sm:text-3xl">Let&rsquo;s talk.</h2>
        <p className="mt-2 max-w-[46ch] text-sm leading-relaxed text-secondary-foreground/75 sm:text-base">
          Backend systems, data platforms, or AI agents &mdash; I&rsquo;m happy to compare notes.
        </p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-shrink-0">
        {/* 4px less beside the icon than beside the words: a glyph box carries its own whitespace */}
        <Button size="lg" asChild className="pl-7 pr-8">
          <Link to="/#contact">
            <Send className="w-4 h-4" aria-hidden="true" />
            Get in Touch
          </Link>
        </Button>
        <Button
          size="lg"
          variant="outline"
          asChild
          className="border-secondary-foreground/40 bg-transparent pl-7 pr-8 text-secondary-foreground hover:bg-secondary-foreground/10 hover:text-secondary-foreground"
        >
          <a href="https://cal.com/kuldeep.pal/meet-kuldeep" target="_blank" rel="noopener noreferrer">
            <CalendarDays className="w-4 h-4" aria-hidden="true" />
            Book a Call
            <span className="sr-only">(opens in new tab)</span>
          </a>
        </Button>
      </div>
    </div>
  </motion.div>
);

export const Footer = ({ closingCta = true }: { closingCta?: boolean }) => {
  const { pathname } = useLocation();
  const isHome = pathname === "/";

  return (
    // The closing band sits inside the footer landmark, so no content falls outside one
    <footer>
      {closingCta && !isHome ? (
        <div className="px-4 pb-12 sm:px-6 sm:pb-16">
          <div className="mx-auto w-full max-w-6xl">
            <ContactCta />
          </div>
        </div>
      ) : null}

      <div className="border-t border-border/70 px-4 py-10 sm:px-6">
        <div className="mx-auto w-full max-w-6xl">
          {isHome ? (
            <blockquote className="mb-8 border-b border-border/50 pb-8 text-center">
              <p className="font-display text-xl font-medium leading-relaxed text-foreground sm:text-2xl">
                &ldquo;{quote.text}&rdquo;
              </p>
              <cite className="mt-2 block text-xs not-italic text-muted-foreground">— {quote.author}</cite>
            </blockquote>
          ) : null}

          <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
            <div className="text-center md:text-left">
              <p className="font-semibold">Kuldeep Pal</p>
              <p className="text-sm text-muted-foreground">Senior Software Engineer · Backend · Data · AI</p>
            </div>

            <SocialRow />

            <p className="text-sm text-muted-foreground">Bengaluru, India © {new Date().getFullYear()}</p>
          </div>
        </div>
      </div>
    </footer>
  );
};
