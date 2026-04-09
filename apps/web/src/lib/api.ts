import type { Doctor, DoctorListResponse, SearchParams } from "@/types/doctor";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export async function searchDoctors(params: SearchParams): Promise<DoctorListResponse> {
  const query = new URLSearchParams();
  if (params.q) query.set("q", params.q);
  if (params.specialty) query.set("specialty", params.specialty);
  if (params.city) query.set("city", params.city);
  if (params.state) query.set("state", params.state);
  if (params.accepting_patients !== undefined)
    query.set("accepting_patients", String(params.accepting_patients));
  if (params.limit) query.set("limit", String(params.limit));
  if (params.offset) query.set("offset", String(params.offset));
  if (params.sort) query.set("sort", params.sort);

  const res = await fetch(`${API_URL}/api/doctors?${query.toString()}`, {
    next: { revalidate: 60 },
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export async function getDoctorBySlug(slug: string): Promise<Doctor | null> {
  const res = await fetch(`${API_URL}/api/doctors/${slug}`, {
    next: { revalidate: 300 },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export const SPECIALTIES = [
  "Cardiology",
  "Dermatology",
  "Emergency Medicine",
  "Family Medicine",
  "Gastroenterology",
  "Internal Medicine",
  "Neurology",
  "Obstetrics & Gynecology",
  "Oncology",
  "Ophthalmology",
  "Orthopedics",
  "Pediatrics",
  "Psychiatry",
  "Pulmonology",
  "Radiology",
  "Surgery",
  "Urology",
];
