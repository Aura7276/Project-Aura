import { z } from "zod";
export const facets = [
  "opening",
  "visual_hook",
  "spoken_hook",
  "pacing",
  "caption",
  "payoff",
] as const;
export const reviewSchema = z.object({
  source: z
    .string()
    .regex(/^https:\/\/(www\.)?instagram\.com\/reel\/[A-Za-z0-9_-]+\/?$/),
  observations: z.object(
    Object.fromEntries(
      facets.map((k) => [k, z.string().trim().max(2000)]),
    ) as Record<(typeof facets)[number], z.ZodString>,
  ),
  hypothesis: z.string().trim().min(1).max(2000),
  next_test: z.string().trim().min(1).max(2000),
  limitations: z.string().trim().min(1).max(2000),
});
export type ReelReview = z.infer<typeof reviewSchema> & {
  id: string;
  created_at: string;
};
