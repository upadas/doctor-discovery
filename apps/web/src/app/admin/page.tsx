import Link from "next/link";
import { searchDoctors } from "@/lib/api";

export default async function AdminDashboardPage() {
  let result;
  try {
    result = await searchDoctors({ limit: 100, offset: 0 });
  } catch {
    result = { data: [], total: 0, limit: 100, offset: 0 };
  }

  const verifiedCount = result.data.filter((d) => d.verified).length;
  const acceptingCount = result.data.filter((d) => d.accepting_patients).length;

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Doctor Profiles</h1>
        <Link
          href="/admin/doctors/new"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors"
        >
          + Add Doctor
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="text-2xl font-bold text-gray-900">{result.total}</div>
          <div className="text-sm text-gray-500 mt-1">Total Doctors</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="text-2xl font-bold text-blue-600">{verifiedCount}</div>
          <div className="text-sm text-gray-500 mt-1">Verified</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="text-2xl font-bold text-green-600">{acceptingCount}</div>
          <div className="text-sm text-gray-500 mt-1">Accepting Patients</div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Name</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Specialty</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Location</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Status</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {result.data.map((doctor) => (
              <tr key={doctor.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900">{doctor.name}</td>
                <td className="px-4 py-3 text-gray-600">{doctor.specialty}</td>
                <td className="px-4 py-3 text-gray-600">
                  {doctor.location_city}, {doctor.location_state}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    {doctor.verified && (
                      <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded-full">
                        Verified
                      </span>
                    )}
                    {doctor.accepting_patients && (
                      <span className="bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full">
                        Accepting
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/admin/doctors/${doctor.id}/edit`}
                    className="text-blue-600 hover:text-blue-800 text-xs font-medium"
                  >
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
            {result.data.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                  No doctors yet.{" "}
                  <Link href="/admin/doctors/new" className="text-blue-600 hover:underline">
                    Add the first one.
                  </Link>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
