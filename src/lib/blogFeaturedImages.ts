import jpgRandomName from "@/assets/blog-featured/random-name-picker-fair-fun-easy.jpg";
import webpRandomName from "@/assets/blog-featured/random-name-picker-fair-fun-easy.webp";
import jpgIcebreaker from "@/assets/blog-featured/best-icebreaker-games-office-meetings.jpg";
import webpIcebreaker from "@/assets/blog-featured/best-icebreaker-games-office-meetings.webp";
import jpgStudents from "@/assets/blog-featured/best-spin-wheel-games-for-students.jpg";
import webpStudents from "@/assets/blog-featured/best-spin-wheel-games-for-students.webp";
import jpgTeamBuilding from "@/assets/blog-featured/spin-wheel-team-building-activities.jpg";
import webpTeamBuilding from "@/assets/blog-featured/spin-wheel-team-building-activities.webp";
import jpgClassroom from "@/assets/blog-featured/classroom-spinner-beyond-name-picking.jpg";
import webpClassroom from "@/assets/blog-featured/classroom-spinner-beyond-name-picking.webp";
import jpgRaffle from "@/assets/blog-featured/fair-raffle-without-paper-tickets.jpg";
import webpRaffle from "@/assets/blog-featured/fair-raffle-without-paper-tickets.webp";
import jpgCouples from "@/assets/blog-featured/fun-ways-decide-where-to-eat-couples.jpg";
import webpCouples from "@/assets/blog-featured/fun-ways-decide-where-to-eat-couples.webp";
import jpgSecretSanta from "@/assets/blog-featured/virtual-secret-santa-online.jpg";
import webpSecretSanta from "@/assets/blog-featured/virtual-secret-santa-online.webp";
import jpgChristmasActivity from "@/assets/blog-featured/christmas-activity-ideas.jpg";
import webpChristmasActivity from "@/assets/blog-featured/christmas-activity-ideas.webp";
import jpgKrisKringle from "@/assets/blog-featured/kris-kringle-vs-secret-santa-guide.jpg";
import webpKrisKringle from "@/assets/blog-featured/kris-kringle-vs-secret-santa-guide.webp";
import jpgTruthOrDare from "@/assets/blog-featured/truth-or-dare-questions.jpg";
import webpTruthOrDare from "@/assets/blog-featured/truth-or-dare-questions.webp";

/** Vite-resolved paths: JPEG fallback + WebP for in-app `OptimizedImage`. */
const bySlug: Record<
  string,
  { jpg: string; webp: string }
> = {
  "random-name-picker-fair-fun-easy": { jpg: jpgRandomName, webp: webpRandomName },
  "best-icebreaker-games-office-meetings": { jpg: jpgIcebreaker, webp: webpIcebreaker },
  "best-spin-wheel-games-for-students": { jpg: jpgStudents, webp: webpStudents },
  "spin-wheel-team-building-activities": { jpg: jpgTeamBuilding, webp: webpTeamBuilding },
  "classroom-spinner-beyond-name-picking": { jpg: jpgClassroom, webp: webpClassroom },
  "fair-raffle-without-paper-tickets": { jpg: jpgRaffle, webp: webpRaffle },
  "fun-ways-decide-where-to-eat-couples": { jpg: jpgCouples, webp: webpCouples },
  "virtual-secret-santa-online": { jpg: jpgSecretSanta, webp: webpSecretSanta },
  "christmas-activity-ideas": { jpg: jpgChristmasActivity, webp: webpChristmasActivity },
  "kris-kringle-vs-secret-santa-guide": { jpg: jpgKrisKringle, webp: webpKrisKringle },
  "truth-or-dare-questions": { jpg: jpgTruthOrDare, webp: webpTruthOrDare },
};

/** 800 px WebP copies for phones (scripts/generate-blog-hero-800.mjs). */
const webp800ByPath = import.meta.glob("../assets/blog-featured/*-800.webp", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;

export function getBlogFeaturedImageWebp800Src(slug: string): string | undefined {
  return webp800ByPath[`../assets/blog-featured/${slug}-800.webp`];
}

/** JPEG URL for `<img>` fallback and social/meta (broad crawler support). */
export function getBlogFeaturedImageSrc(slug: string): string | undefined {
  return bySlug[slug]?.jpg;
}

export function getBlogFeaturedImageWebpSrc(slug: string): string | undefined {
  return bySlug[slug]?.webp;
}

/** Absolute URL for Open Graph / Twitter Card / JSON-LD (canonical public JPEG). */
export function getBlogFeaturedImageAbsoluteUrl(
  slug: string,
  siteOrigin: string,
): string | undefined {
  if (!bySlug[slug]) return undefined;
  return `${siteOrigin}/blog-featured/${slug}.jpg`;
}

/** True when this slug has a featured image in the shared map. */
export function hasBlogFeaturedImage(slug: string): boolean {
  return slug in bySlug;
}
