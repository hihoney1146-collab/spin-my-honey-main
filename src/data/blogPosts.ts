import type { BlogPost } from "./blogTypes";
import { bestSpinWheelGamesForStudents } from "./blogContent/best-spin-wheel-games-for-students";
import { bestIcebreakerGamesOfficeMeetings } from "./blogContent/best-icebreaker-games-office-meetings";
import { spinWheelTeamBuildingActivities } from "./blogContent/spin-wheel-team-building-activities";
import { classroomSpinnerBeyondNamePicking } from "./blogContent/classroom-spinner-beyond-name-picking";
import { fairRaffleWithoutPaperTickets } from "./blogContent/fair-raffle-without-paper-tickets";
import { krisKringleVsSecretSantaGuide } from "./blogContent/kris-kringle-vs-secret-santa-guide";
import { christmasActivityIdeas } from "./blogContent/christmas-activity-ideas";
import { truthOrDareQuestions } from "./blogContent/truth-or-dare-questions";
import {
  randomNamePickerDraft,
  couplesDinnerDraft,
  virtualSecretSantaDraft,
} from "./blogPostsDrafts";

export type { BlogContentBlock, BlogFaq, BlogPost } from "./blogTypes";

export const blogPosts: BlogPost[] = [
  randomNamePickerDraft,
  bestIcebreakerGamesOfficeMeetings,
  bestSpinWheelGamesForStudents,
  spinWheelTeamBuildingActivities,
  classroomSpinnerBeyondNamePicking,
  fairRaffleWithoutPaperTickets,
  krisKringleVsSecretSantaGuide,
  christmasActivityIdeas,
  truthOrDareQuestions,
  couplesDinnerDraft,
  virtualSecretSantaDraft,
];

const bySlug = new Map(blogPosts.map((p) => [p.slug, p]));

export function getAllBlogPosts(): BlogPost[] {
  return blogPosts.filter((p) => p.indexed !== false);
}

/** All posts including noindex drafts (for direct URL rendering). */
export function getAllBlogPostsIncludingDrafts(): BlogPost[] {
  return blogPosts.slice();
}

export function getBlogPostBySlug(slug: string | undefined): BlogPost | null {
  if (!slug) return null;
  return bySlug.get(slug) ?? null;
}
