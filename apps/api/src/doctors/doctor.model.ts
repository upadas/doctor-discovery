import { z } from "zod";

export const DoctorSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  email: z.string().email(),
  specialty: z.string().min(1),
  bio: z.string().nullable().optional(),
  location_city: z.string().min(1),
  location_state: z.string().min(2).max(2),
  latitude: z.number().nullable().optional(),
  longitude: z.number().nullable().optional(),
  rating: z.number().min(0).max(5).default(0),
  review_count: z.number().int().min(0).default(0),
  accepting_patients: z.boolean().default(true),
  availability: z.record(z.unknown()).nullable().optional(),
  languages: z.array(z.string()).optional(),
  education: z.array(z.record(z.unknown())).nullable().optional(),
  certifications: z.array(z.string()).optional(),
  photo_url: z.string().url().nullable().optional(),
  verified: z.boolean().default(false),
  npi_number: z.string().nullable().optional(),
  created_at: z.string().or(z.date()),
  updated_at: z.string().or(z.date()),
});

export type Doctor = z.infer<typeof DoctorSchema>;

export const CreateDoctorSchema = DoctorSchema.omit({
  id: true,
  rating: true,
  review_count: true,
  created_at: true,
  updated_at: true,
});

export const UpdateDoctorSchema = CreateDoctorSchema.partial();

export type CreateDoctor = z.infer<typeof CreateDoctorSchema>;
export type UpdateDoctor = z.infer<typeof UpdateDoctorSchema>;

export const SearchDoctorSchema = z.object({
  q: z.string().optional(),
  specialty: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  accepting_patients: z
    .string()
    .transform((v) => v === "true")
    .optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
  sort: z.enum(["rating", "name"]).default("rating"),
});

export type SearchDoctor = z.infer<typeof SearchDoctorSchema>;
