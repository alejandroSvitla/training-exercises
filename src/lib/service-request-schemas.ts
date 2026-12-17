import { z } from 'zod';
import { SORT_FIELDS } from '@/lib/service-request-sort';

// Query params for GET /api/service-requests.
// CLA-5 will extend this schema with q / category / priority / status.
export const listQuerySchema = z.object({
  sortBy: z.enum(SORT_FIELDS).optional(),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
});

export type ListQuery = z.infer<typeof listQuerySchema>;
