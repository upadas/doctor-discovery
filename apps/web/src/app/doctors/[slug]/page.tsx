import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDoctorBySlug } from "@/lib/api";

interface PageProps {
  params: { slug: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const doctor = await getDoctorBySlug(params.slug);
  if (!doctor) return { title: "Doctor not found" };
  return {
    title: `${doctor.name} — ${doctor.specialty} in ${doctor.location_city} | DoctorDiscovery`,
    description: doctor.bio ?? `${doctor.name} is a ${doctor.specialty} doctor in ${doctor.location_city}, ${doctor.location_state}.`,
  };
}

export default async function DoctorProfilePage({ params }: PageProps) {
  const doctor = await getDoctorBySlug(params.slug);
  if (!doctor) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Physician",
    name: doctor.name,
    medicalSpecialty: doctor.specialty,
    address: {
      "@type": "PostalAddress",
      addressLocality: doctor.location_city,
      addressRegion: doctor.location_state,
      addressCountry: "US",
    },
    aggregateRating: doctor.review_count > 0
      ? {
          "@type": "AggregateRating",
          ratingValue: doctor.rating,
          reviewCount: doctor.review_count,
        }
      : undefined,
    image: doctor.photo_url ?? undefined,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <a href="/search" className="text-blue-600 text-sm hover:underline mb-6 block">
          ← Back to search
        </a>

        {/* Profile header */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 md:p-8 mb-6">
          <div className="flex flex-col md:flex-row gap-6 items-start">
            <div className="w-24 h-24 rounded-full bg-blue-100 flex items-center justify-center text-4xl font-bold text-blue-600 flex-shrink-0">
              {doctor.photo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={doctor.photo_url}
                  alt={doctor.name}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                doctor.name.charAt(0)
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-start justify-between flex-wrap gap-2">
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                    {doctor.name}
                  </h1>
                  <p className="text-blue-600 text-lg font-medium">{doctor.specialty}</p>
                  <p className="text-gray-500">
                    {doctor.location_city}, {doctor.location_state}
                  </p>
                </div>
                {doctor.verified && (
                  <span className="bg-blue-50 text-blue-700 text-sm font-medium px-3 py-1 rounded-full border border-blue-200">
                    ✓ Verified
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-4 mt-4">
                {doctor.review_count > 0 && (
                  <div className="flex items-center gap-1">
                    <span className="text-yellow-500 text-lg">★</span>
                    <span className="font-semibold">{doctor.rating.toFixed(1)}</span>
                    <span className="text-gray-400 text-sm">({doctor.review_count} reviews)</span>
                  </div>
                )}
                <span
                  className={`text-sm font-medium px-3 py-1 rounded-full ${
                    doctor.accepting_patients
                      ? "bg-green-50 text-green-700 border border-green-200"
                      : "bg-gray-100 text-gray-500 border border-gray-200"
                  }`}
                >
                  {doctor.accepting_patients ? "Accepting new patients" : "Not accepting patients"}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Main info */}
          <div className="md:col-span-2 space-y-6">
            {doctor.bio && (
              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <h2 className="text-lg font-semibold mb-3">About</h2>
                <p className="text-gray-600 leading-relaxed">{doctor.bio}</p>
              </div>
            )}

            {doctor.education && Array.isArray(doctor.education) && doctor.education.length > 0 && (
              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <h2 className="text-lg font-semibold mb-3">Education</h2>
                <ul className="space-y-2">
                  {doctor.education.map((edu, i) => (
                    <li key={i} className="text-gray-600 flex items-start gap-2">
                      <span className="text-blue-500 mt-1">•</span>
                      <span>{String((edu as Record<string, unknown>).degree ?? "")} — {String((edu as Record<string, unknown>).school ?? "")}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {doctor.certifications && doctor.certifications.length > 0 && (
              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <h2 className="text-lg font-semibold mb-3">Certifications</h2>
                <div className="flex flex-wrap gap-2">
                  {doctor.certifications.map((cert, i) => (
                    <span key={i} className="bg-blue-50 text-blue-700 text-sm px-3 py-1 rounded-full border border-blue-100">
                      {cert}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="font-semibold mb-3 text-gray-900">Details</h3>
              <dl className="space-y-2 text-sm">
                <div>
                  <dt className="text-gray-500">Specialty</dt>
                  <dd className="font-medium">{doctor.specialty}</dd>
                </div>
                <div>
                  <dt className="text-gray-500">Location</dt>
                  <dd className="font-medium">{doctor.location_city}, {doctor.location_state}</dd>
                </div>
                {doctor.languages && doctor.languages.length > 0 && (
                  <div>
                    <dt className="text-gray-500">Languages</dt>
                    <dd className="font-medium">{doctor.languages.join(", ")}</dd>
                  </div>
                )}
                {doctor.npi_number && (
                  <div>
                    <dt className="text-gray-500">NPI Number</dt>
                    <dd className="font-medium font-mono">{doctor.npi_number}</dd>
                  </div>
                )}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
