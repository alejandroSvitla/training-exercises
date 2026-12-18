export interface ServiceRequest {
  id: number;
  title: string;
  description: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  priority: 'emergency' | 'urgent' | 'routine' | 'low';
  category: 'electrical' | 'plumbing' | 'hvac' | 'structural' | 'safety' | 'general';
  location: string;
  requester_name: string;
  requester_email: string;
  assigned_technician_id: number | null;
  created_at: string;
  updated_at: string;
}

export interface Technician {
  id: number;
  name: string;
  email: string;
  phone: string;
  specialties: string[] | string;
  certification_level: 'junior' | 'mid' | 'senior' | 'specialist';
  available: boolean | number;
  current_location: string;
}

export interface TriageResult {
  category: string;
  priority: string;
  skillLevel: string;
  suggestedResponse: string;
  reasoning: string;
  /** Model's own estimate, integer 0 to 100 (not a measured probability) */
  confidence: number;
}

/** A triage result as returned by the API */
export interface TriageResponse extends TriageResult {
  cached: boolean;
}

/** One entry of the batch endpoint's `data` array, in request order */
export type BatchTriageItem =
  | { success: true; data: TriageResponse }
  | { success: false; error: string };

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
