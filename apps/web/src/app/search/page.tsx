import type { Metadata } from "next";
import Link from "next/link";
import { searchDoctors, SPECIALTIES } from "@/lib/api";
import type { SearchParams } from "@/types/doctor";

interface PageProps {
  searchParams: {
    q?: string;
    specialty?: string;
    city?: string;
    state?: string;
    accepting_patients?: string;
    page?: string;
    sort?: string;
  };
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const parts = [];
  if (searchParams.specialty) parts.push(searchParams.specialty);
  if (searchParams.city) parts.push(searchParams.city);
  const title = parts.length > 0
    ? `${parts.join(" in ")} Doctors — DoctorDiscovery`
    : "Search Doctors — DoctorDiscovery";
  return { title };
}

const PAGE_SIZE = 20;

export default async function SearchPage({ searchParams }: PageProps) {
  const page = parseInt(searchParams.page ?? "1", 10);
  const offset = (page - 1) * PAGE_SIZE;

  const params: SearchParams = {
    q: searchParams.q,
    specialty: searchParams.specialty,
    city: searchParams.city,
    state: searchParams.state,
    accepting_patients:
      searchParams.accepting_patients === "true" ? true : undefined,
    limit: PAGE_SIZE,
    offset,
    sort: (searchParams.sort as "rating" | "name") ?? "rating",
  };

  let result;
  try {
    result = await searchDoctors(params);
  } catch {
    result = { data: [], total: 0, limit: PAGE_SIZE, offset };
  }

  const totalPages = Math.ceil(result.total / PAGE_SIZE);

  const buildQuery = (overrides: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const merged = { ...searchParams, ...overrides };
    for (const [k, v] of Object.entries(merged)) {
      if (v) p.set(k, v);
    }
    return p.toString();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Filters */}
      <form className="bg-white rounded-xl border border-gray-200 p-4 mb-6 grid grid-cols-2 md:grid-cols-4 gap-3">
        <input
          name="q"
          defaultValue={searchParams.q}
          placeholder="Search by name or keyword"
          className="col-span-2 md:col-span-1 px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select
          name="specialty"
          defaultValue={searchParams.specialty}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        >
          <option value="">Any specialty</option>
          {SPECIALTIES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <input
          name="city"
          defaultValue={searchParams.city}
          placeholder="City"
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors"
        >
          Search
        </button>
      </form>

      {/* Results header */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-gray-600">
          {result.total} doctor{result.total !== 1 ? "s" : ""} found
        </p>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-gray-500">Sort:</span>
          <Link
            href={`/search?${buildQuery({ sort: "rating", page: "1" })}`}
            className={`px-3 py-1 rounded-full ${params.sort === "rating" ? "bg-blue-100 text-blue-700 font-medium" : "text-gray-600 hover:text-gray-900"}`}
          >
            Top rated
          </Link>
          <Link
            href={`/search?${buildQuery({ sort: "name", page: "1" })}`}
            className={`px-3 py-1 rounded-full ${params.sort === "name" ? "bg-blue-100 text-blue-700 font-medium" : "text-gray-600 hover:text-gray-900"}`}
          >
            Name A–Z
          </Link>
        </div>
      </div>

      {/* Doctor cards */}
      {result.data.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <p className="text-lg font-medium mb-2">No doctors found</p>
          <p>Try adjusting your search filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {result.data.map((doctor) => (
            <Link
              key={doctor.id}
              href={`/doctors/${doctor.id}`}
              className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow flex gap-4"
            >
              <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 text-2xl font-bold text-blue-600">
                {doctor.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="font-semibold text-gray-900 truncate">{doctor.name}</h2>
                <p className="text-blue-600 text-sm">{doctor.specialty}</p>
                <p className="text-gray-500 text-sm">{doctor.location_city}, {doctor.location_state}</p>
                <div className="flex items-center gap-3 mt-2 text-sm">
                  <span className="text-yellow-500 font-medium">
                    ★ {doctor.rating.toFixed(1)}
                  </span>
                  <span className="text-gray-400">({doctor.review_count} reviews)</span>
                  {doctor.accepting_patients && (
                    <span className="text-green-600 font-medium">Accepting patients</span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {page > 1 && (
            <Link
              href={`/search?${buildQuery({ page: String(page - 1) })}`}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50"
            >
              Previous
            </Link>
          )}
          <span className="text-sm text-gray-600">
            Page {page} of {totalPages}
          </span>
          {page < totalPages && (
            <Link
              href={`/search?${buildQuery({ page: String(page + 1) })}`}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50"
            >
              Next
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
