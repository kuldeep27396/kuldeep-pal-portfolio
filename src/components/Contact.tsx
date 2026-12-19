import { FormEvent, useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, MapPin, Send, CalendarDays } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { fadeInUp } from "@/lib/motion";

/** Same address as every "Book a Call" button on the site. */
const BOOK_CALL_URL = "https://cal.com/kuldeep.pal/meet-kuldeep";

export const Contact = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  // A failed send stays beside the form until the next attempt — a corner toast
  // disappears, and this is the one message the visitor must not think went through
  const [failure, setFailure] = useState("");

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setFailure("");

    const form = event.currentTarget;
    const formData = new FormData(form);
    formData.append("access_key", import.meta.env.VITE_WEB3FORMS_ACCESS_KEY ?? "");

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formData,
      });

      const data = await response.json().catch(() => null);

      if (data?.success) {
        toast.success("Message sent — I’ll get back to you soon.");
        form.reset();
      } else {
        setFailure("Your message didn’t send. Please try again in a moment.");
      }
    } catch {
      setFailure("Your message didn’t send — the connection failed. Check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="scroll-mt-24 px-4 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto w-full max-w-6xl">
        <motion.div {...fadeInUp} className="mb-10 sm:mb-12">
          <h2 className="text-2xl font-semibold sm:text-3xl">Get in Touch</h2>
          <p className="mt-3 text-muted-foreground text-measure">
            For opportunities, collaboration, or technical conversations around data platforms, AI systems,
            and backend engineering, send a message here.
          </p>
        </motion.div>

        <div className="mx-auto grid max-w-5xl gap-4 lg:grid-cols-[0.85fr_1.15fr]">
          <motion.div {...fadeInUp} className="rounded-xl bg-card p-5 shadow-soft sm:p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-tone-cloud-bg text-tone-cloud-fg">
              <MapPin className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-lg font-semibold">Location</h3>
            <p className="mt-1 text-sm text-muted-foreground">Bengaluru, India</p>

            <div className="mt-5 space-y-3">
              <p className="text-sm leading-relaxed text-muted-foreground">
                Best for senior software engineering roles across backend systems, data platforms,
                and AI agents.
              </p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Messages are submitted directly through the form. Your message, name, and email are sent
                securely without showing a personal email address on the page.
              </p>
              <Button variant="outline" className="mt-2 w-full justify-center gap-2 pl-3 pr-4 sm:w-auto" asChild>
                <a href={BOOK_CALL_URL} target="_blank" rel="noopener noreferrer">
                  <CalendarDays className="h-4 w-4" aria-hidden="true" />
                  Book a Call
                  <span className="sr-only">(opens in new tab)</span>
                </a>
              </Button>
            </div>
          </motion.div>

          <motion.form
            {...fadeInUp}
            transition={{ ...fadeInUp.transition, delay: 0.08 }}
            onSubmit={onSubmit}
            // min-w-0: a grid cell is never narrower than what it holds unless told it may be, and the
            // message field's own scrolling needs the form to shrink on a narrow screen
            className="min-w-0 space-y-4 rounded-xl bg-card p-5 shadow-soft sm:p-6"
          >
            <input type="hidden" name="subject" value="New portfolio contact submission" />
            <input type="hidden" name="from_name" value="Kuldeep Pal Portfolio" />
            {/* Honeypot field for spam bots — visually hidden, skipped in tab order */}
            <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="contact-name" className="text-sm font-medium">
                  Name
                </label>
                <Input id="contact-name" name="name" placeholder="Your name" autoComplete="name" required />
              </div>
              <div className="space-y-2">
                <label htmlFor="contact-email" className="text-sm font-medium">
                  Work Email
                </label>
                <Input
                  id="contact-email"
                  name="email"
                  type="email"
                  placeholder="you@company.com"
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="contact-company" className="text-sm font-medium">
                Company <span className="font-normal text-muted-foreground">(optional)</span>
              </label>
              <Input id="contact-company" name="company" placeholder="Company or team" autoComplete="organization" />
            </div>

            <div className="space-y-2">
              <label htmlFor="contact-message" className="text-sm font-medium">
                Message
              </label>
              <Textarea
                id="contact-message"
                name="message"
                placeholder="Tell me a bit about the role, project, or reason for reaching out."
                className="min-h-[160px]"
                required
              />
            </div>

            {failure ? (
              <div
                role="alert"
                className="flex flex-col gap-2 rounded-lg border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between sm:gap-4"
              >
                <p className="flex items-start gap-2 leading-relaxed">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
                  {failure}
                </p>
                <a
                  href={BOOK_CALL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 py-1 font-medium text-primary underline underline-offset-4"
                >
                  Book a call instead
                  <span className="sr-only"> (opens in new tab)</span>
                </a>
              </div>
            ) : null}

            <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-muted-foreground" role="status" aria-live="polite">
                {isSubmitting ? "Sending…" : ""}
              </p>
              <Button type="submit" className="w-full justify-center gap-2 pl-3 pr-4 sm:w-auto" disabled={isSubmitting}>
                <Send className="h-4 w-4" aria-hidden="true" />
                {isSubmitting ? "Sending…" : "Send Message"}
              </Button>
            </div>
          </motion.form>
        </div>
      </div>
    </section>
  );
};
