/**
 * Travel stories for the "Beyond the desk" section on the home page.
 *
 * Adding a trip:
 *   1. Drop a landscape photo (about 1200px wide) at public/travel/<id>.jpg
 *   2. Add an entry to `trips` below.
 *
 * The section stays hidden while the list is empty.
 */
export type Trip = {
  /** Anchor id and image name — the photo is loaded from public/travel/<id>.jpg */
  id: string;
  /** Headline: the country or region */
  place: string;
  /** Chip on the photo: the cities or the spot (defaults to `place`) */
  spot?: string;
  /** One line in your own voice — rendered in the handwritten face */
  quip: string;
  /** Two or three sentences, shown on the card and under the enlarged photo */
  story: string;
  /** Describes the photo for screen readers */
  alt: string;
};

export const trips: Trip[] = [];

export const tripPhoto = (trip: Trip) => `/travel/${trip.id}.jpg`;
