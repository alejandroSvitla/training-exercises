import { z } from 'zod';

export const CATEGORIES = ['electrical', 'plumbing', 'hvac', 'structural', 'safety', 'general'] as const;
export const PRIORITIES = ['emergency', 'urgent', 'routine', 'low'] as const;
export const SKILL_LEVELS = ['junior', 'mid', 'senior', 'specialist'] as const;

export const MAX_DESCRIPTION_LENGTH = 5000;
export const MAX_BATCH_SIZE = 10;

const descriptionSchema = z
  .string({ error: 'Description is required' })
  .trim()
  .min(1, { error: 'Description is required' })
  .max(MAX_DESCRIPTION_LENGTH, {
    error: `Description too long (max ${MAX_DESCRIPTION_LENGTH} characters)`,
  });

export const triageInputSchema = z.object({
  description: descriptionSchema,
});

export const batchTriageInputSchema = z.object({
  descriptions: z
    .array(descriptionSchema, { error: 'Descriptions must be an array' })
    .min(1, { error: 'At least one description is required' })
    .max(MAX_BATCH_SIZE, { error: `Too many descriptions (max ${MAX_BATCH_SIZE})` }),
});

/** Shape the model must return. Validated before use and before caching. */
export const triageOutputSchema = z.object({
  category: z.enum(CATEGORIES),
  priority: z.enum(PRIORITIES),
  skillLevel: z.enum(SKILL_LEVELS),
  suggestedResponse: z.string().min(1),
  reasoning: z.string().min(1),
  confidence: z.number().int().min(0).max(100),
});
