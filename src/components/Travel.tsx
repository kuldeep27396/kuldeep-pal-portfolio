import type { ReactNode } from "react";
import { motion } from "framer-motion";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Camera, MapPin } from "lucide-react";
import { trips, tripPhoto, type Trip } from "@/data/travel";
import { fadeInUp, staggerContainer, staggerItem } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Card = Trip & {
  /** Stand-in shown in dev before any real trips exist */
  sample?: boolean;
};

/**
 * Dev-only stand-ins so the layout can be reviewed before any photos exist.
 * They are never rendered in a production build (see `Travel`).
 */
const sampleTrips: Card[] = [
  {
    id: "first-trip",
    place: "First trip",
    quip: "a one-line hook in your own voice",
    story:
      "Two or three sentences about this trip — what you saw, what stayed with you, and why you would go back. Keep it short enough to scan.",
    alt: "",
    sample: true,
  },
  {
    id: "second-trip",
    place: "Second trip",
    quip: "shorter hook",
    story: "A second story, roughly the same length as the first so the three cards end level.",
    alt: "",
    sample: true,
  },
  {
    id: "third-trip",
    place: "Third trip",
    quip: "and one more, in the same voice",
    story:
      "A third story. The photo for each card belongs at public/travel/<id>.jpg; the id above is the file name.",
    alt: "",
    sample: true,
  },
];

/** Alternating tilts — cards read as prints laid on a desk, straightening on hover */
const tilts = ["-rotate-1", "rotate-1", "-rotate-1"];
const sampleTints = [
  "from-tone-cloud-bg to-tone-backend-bg",
  "from-tone-frontend-bg to-tone-craft-bg",
  "from-tone-ai-bg to-tone-data-bg",
];

const Placeholder = ({ trip, index, className }: { trip: Card; index: number; className?: string }) => (
  <div
    className={cn(
      "flex h-full w-full flex-col items-center justify-center gap-1.5 bg-gradient-to-br px-6 text-center",
      sampleTints[index % sampleTints.length],
      className,
    )}
    aria-hidden="true"
  >
    <Camera className="h-6 w-6 text-foreground/50" />
    <p className="font-hand text-3xl leading-tight text-foreground/80">your photo here</p>
    <p className="font-mono text-xs text-muted-foreground">public/travel/{trip.id}.jpg</p>
  </div>
);

/** Enlarged photo over a dimmed page — any click, Escape, or the close control dismisses it. */
const PhotoViewer = ({ trip, index, children }: { trip: Card; index: number; children: ReactNode }) => (
  <DialogPrimitive.Root>
    <DialogPrimitive.Trigger asChild>{children}</DialogPrimitive.Trigger>
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
      <DialogPrimitive.Content
        className="fixed inset-0 z-50 flex items-center justify-center p-4 outline-none sm:p-10"
        aria-describedby={undefined}
      >
        <DialogPrimitive.Title className="sr-only">{trip.place}</DialogPrimitive.Title>
        <DialogPrimitive.Description className="sr-only">{trip.story}</DialogPrimitive.Description>
        <DialogPrimitive.Close asChild>
          <button
            type="button"
            className="flex h-full w-full cursor-zoom-out flex-col items-center justify-center gap-4"
            aria-label="Close photo"
          >
            <div className="flex w-full flex-col items-center gap-4">
              {import.meta.env.DEV && trip.sample ? (
                <div className="w-full max-w-3xl overflow-hidden rounded-xl shadow-lift">
                  <Placeholder trip={trip} index={index} className="aspect-[4/3]" />
                </div>
              ) : (
                <img
                  src={tripPhoto(trip)}
                  alt={trip.alt}
                  className="mx-auto max-h-[68vh] w-auto max-w-full rounded-xl shadow-lift sm:max-h-[72vh]"
                />
              )}
              <div className="max-w-[60ch] text-center">
                <p className="font-hand text-2xl leading-tight text-white">{trip.place}</p>
                <p className="mt-1 text-sm leading-relaxed text-white/80">{trip.story}</p>
              </div>
            </div>
          </button>
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  </DialogPrimitive.Root>
);

const TripCard = ({ trip, index }: { trip: Card; index: number }) => (
  <motion.div variants={staggerItem}>
    <article
      className={cn(
        "group overflow-hidden rounded-xl bg-card shadow-soft transition-[transform,box-shadow] duration-300 hover:rotate-0 hover:shadow-lift",
        tilts[index % tilts.length],
      )}
    >
      <PhotoViewer trip={trip} index={index}>
        <button
          type="button"
          className="relative block w-full cursor-zoom-in overflow-hidden"
          aria-label={`View photo: ${trip.place}`}
        >
          <span className="block aspect-[4/3]">
            {import.meta.env.DEV && trip.sample ? (
              <Placeholder trip={trip} index={index} />
            ) : (
              <img
                src={tripPhoto(trip)}
                alt={trip.alt}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            )}
          </span>
          <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-card/95 px-3 py-1.5 shadow-soft">
            <MapPin className="h-3 w-3 text-primary" aria-hidden="true" />
            <span className="text-xs font-semibold">{trip.spot ?? trip.place}</span>
          </span>
        </button>
      </PhotoViewer>
      <div className="p-5">
        <h3 className="text-xl">{trip.place}</h3>
        <p className="mt-0.5 font-hand text-2xl leading-tight text-primary">{trip.quip}</p>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{trip.story}</p>
      </div>
    </article>
  </motion.div>
);

/**
 * "Beyond the desk" — travel stories as tilted photo cards (docs/DESIGN.md §7).
 * Renders nothing until `trips` has real entries; in dev, empty data shows
 * labelled sample cards (stripped from production builds) so the layout can be
 * reviewed before photos exist.
 */
export const Travel = () => {
  // Dev shows labelled sample cards until real trips exist; production hides the section.
  const shown: Card[] = import.meta.env.DEV && trips.length === 0 ? sampleTrips : trips;
  if (shown.length === 0) return null;
  const preview = shown.some((trip) => trip.sample);

  return (
    <section id="beyond-the-desk" className="px-4 py-16 sm:px-6 sm:py-24" aria-label="Beyond the desk">
      <div className="mx-auto w-full max-w-6xl">
        <motion.div {...fadeInUp} className="mb-8 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="font-hand text-2xl leading-none text-primary sm:text-3xl">off the clock</span>
          <h2 className="text-2xl font-semibold sm:text-3xl">Beyond the desk</h2>
        </motion.div>

        {import.meta.env.DEV && preview ? (
          <p className="mb-6 rounded-lg border border-dashed border-border px-4 py-3 text-xs leading-relaxed text-muted-foreground">
            Preview with sample cards. This section stays hidden on the live site until real trips are added
            in <code className="font-mono">src/data/travel.ts</code>.
          </p>
        ) : null}

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.1 }}
          className="grid gap-6 px-1.5 sm:grid-cols-2 sm:px-0 lg:grid-cols-3"
        >
          {shown.map((trip, index) => (
            <TripCard key={trip.id} trip={trip} index={index} />
          ))}
        </motion.div>
      </div>
    </section>
  );
};
