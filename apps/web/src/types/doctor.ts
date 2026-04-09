export interface Doctor {
  id: string;
  name: string;
  email: string;
  specialty: string;
  bio?: string | null;
  location_city: string;
  location_state: string;
  latitude?: number | null;
  longitude?: number | null;
  rating: number;
  review_count: number;
  accepting_patients: boolean;
  availability?: Record<string, unknown> | null;
  languages?: string[];
  education?: Record<string, unknown>[] | null;
  certifications?: string[];
  photo_url?: string | null;
  verified: boolean;
  npi_number?: string | null;
  created_at: string;
  updated_at: string;
}

export interface DoctorListResponse {
  data: Doctor[];
  total: number;
  limit: number;
  offset: number;
}

export interface SearchParams {
  q?: string;
  specialty?: string;
  city?: string;
  state?: string;
  accepting_patients?: boolean;
  limit?: number;
  offset?: number;
  sort?: "rating" | "name";
}
