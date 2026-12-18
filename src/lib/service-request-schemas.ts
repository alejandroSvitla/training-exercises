import { z } from 'zod';
import { SORT_FIELDS } from '@/lib/service-request-sort';

// Allowed values follow seed.json (status uses 'assigned' / 'in-progress' /
// 'completed', not the outdated ServiceRequest type in src/types).
export const CATEGORIES = [
  'electrical',
  'plumbing',
  'hvac',
  'structural',
  'safety',
  'general',
] as const;
export const PRIORITIES = ['emergency', 'urgent', 'routine', 'low'] as const;
export const STATUSES = ['open', 'assigned', 'in-progress', 'completed'] as const;

// Query params for GET /api/service-requests (CLA-5).
export const listQuerySchema = z.object({
  q: z.string().trim().min(1).max(100).optional(),
  category: z.enum(CATEGORIES).optional(),
  priority: z.enum(PRIORITIES).optional(),
  status: z.enum(STATUSES).optional(),
  sortBy: z.enum(SORT_FIELDS).optional(),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
});

export type ListQuery = z.infer<typeof listQuerySchema>;

// Body for POST /api/service-requests (CLA-5).
export const createServiceRequestSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200),
  description: z.string().trim().min(1, 'Description is required').max(2000),
  location: z.string().trim().min(1, 'Location is required').max(200),
  category: z.enum(CATEGORIES).default('general'),
  priority: z.enum(PRIORITIES).default('routine'),
  reportedBy: z.string().trim().min(1).max(100).default('Anonymous'),
});

export type CreateServiceRequestInput = z.infer<typeof createServiceRequestSchema>;

// Flattens zod issues into { field: firstMessage } for the
// { success: false, error: 'Validation failed', fields } envelope.
export function toFieldErrors(error: z.ZodError, fallbackKey = 'body'): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    if (issue.code === 'unrecognized_keys') {
      for (const unknownKey of issue.keys) {
        if (!(unknownKey in fields)) fields[unknownKey] = 'Unrecognized key';
      }
      continue;
    }
    const key = String(issue.path[0] ?? fallbackKey);
    if (!(key in fields)) fields[key] = issue.message;
  }
  return fields;
}

// Route param for /api/service-requests/[id] (CLA-6).
export const serviceRequestIdSchema = z.string().regex(/^SR-\d{3,}$/, 'Invalid service request id');

// Body for PATCH /api/service-requests/[id] (CLA-6).
export const updatePrioritySchema = z.strictObject({
  priority: z.enum(PRIORITIES),
});

export type UpdatePriorityInput = z.infer<typeof updatePrioritySchema>;
