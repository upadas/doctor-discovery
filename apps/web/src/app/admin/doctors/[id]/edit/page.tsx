"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import type { Doctor } from "@/types/doctor";

const SPECIALTIES = [
  "Cardiology", "Dermatology", "Emergency Medicine", "Family Medicine",
  "Gastroenterology", "Internal Medicine", "Neurology", "Obstetrics & Gynecology",
  "Oncology", "Ophthalmology", "Orthopedics", "Pediatrics",
  "Psychiatry", "Pulmonology", "Radiology", "Surgery", "Urology",
];

const US_STATES = [
  "AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA",
  "KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ",
  "NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT",
  "VA","WA","WV","WI","WY",
];

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export default function EditDoctorPage() {
  const router = useRouter();
  const params = useParams();
  const doctorId = params.id as string;

  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    async function fetchDoctor() {
      const res = await fetch(`${API_URL}/api/doctors/${doctorId}`, {
        cache: "no-store",
      });
      if (res.status === 404) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      if (!res.ok) {
        setError("Failed to load doctor");
        setLoading(false);
        return;
      }
      setDoctor(await res.json());
      setLoading(false);
    }
    fetchDoctor();
  }, [doctorId]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const form = e.currentTarget;
    const data = {
      name: (form.elements.namedItem("name") as HTMLInputElement).value,
      email: (form.elements.namedItem("email") as HTMLInputElement).value,
      specialty: (form.elements.namedItem("specialty") as HTMLSelectElement).value,
      bio: (form.elements.namedItem("bio") as HTMLTextAreaElement).value || undefined,
      location_city: (form.elements.namedItem("location_city") as HTMLInputElement).value,
      location_state: (form.elements.namedItem("location_state") as HTMLSelectElement).value,
      accepting_patients: (form.elements.namedItem("accepting_patients") as HTMLInputElement).checked,
      verified: (form.elements.namedItem("verified") as HTMLInputElement).checked,
      npi_number: (form.elements.namedItem("npi_number") as HTMLInputElement).value || undefined,
      photo_url: (form.elements.namedItem("photo_url") as HTMLInputElement).value || undefined,
    };

    const res = await fetch(`${API_URL}/api/doctors/${doctorId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      setError(err.error ?? "Failed to update doctor");
      setSaving(false);
      return;
    }

    router.push("/admin");
    router.refresh();
  }

  async function handleDelete() {
    if (!confirm(`Delete ${doctor?.name}? This cannot be undone.`)) return;
    setDeleting(true);
    const res = await fetch(`${API_URL}/api/doctors/${doctorId}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      setError("Failed to delete doctor");
      setDeleting(false);
      return;
    }
    router.push("/admin");
    router.refresh();
  }

  if (loading) {
    return <div className="text-gray-500 py-8">Loading...</div>;
  }

  if (notFound) {
    return (
      <div className="max-w-2xl">
        <div className="flex items-center gap-3 mb-6">
          <a href="/admin" className="text-blue-600 text-sm hover:underline">← Back</a>
          <h1 className="text-2xl font-bold text-gray-900">Doctor Not Found</h1>
        </div>
        <p className="text-gray-600">This doctor profile does not exist.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-3 mb-6">
        <a href="/admin" className="text-blue-600 text-sm hover:underline">← Back</a>
        <h1 className="text-2xl font-bold text-gray-900">Edit Doctor</h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
            <input
              name="name"
              required
              defaultValue={doctor?.name}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
            <input
              name="email"
              type="email"
              required
              defaultValue={doctor?.email}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Specialty *</label>
            <select
              name="specialty"
              required
              defaultValue={doctor?.specialty}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="">Select specialty</option>
              {SPECIALTIES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">NPI Number</label>
            <input
              name="npi_number"
              placeholder="10-digit NPI"
              defaultValue={doctor?.npi_number ?? ""}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">City *</label>
            <input
              name="location_city"
              required
              defaultValue={doctor?.location_city}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">State *</label>
            <select
              name="location_state"
              required
              defaultValue={doctor?.location_state}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="">Select state</option>
              {US_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
            <textarea
              name="bio"
              rows={3}
              defaultValue={doctor?.bio ?? ""}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Photo URL</label>
            <input
              name="photo_url"
              type="url"
              placeholder="https://..."
              defaultValue={doctor?.photo_url ?? ""}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="col-span-2 flex items-center gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                name="accepting_patients"
                type="checkbox"
                defaultChecked={doctor?.accepting_patients}
                className="w-4 h-4 text-blue-600"
              />
              <span className="text-sm text-gray-700">Accepting patients</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                name="verified"
                type="checkbox"
                defaultChecked={doctor?.verified}
                className="w-4 h-4 text-blue-600"
              />
              <span className="text-sm text-gray-700">Verified</span>
            </label>
          </div>
        </div>

        <div className="pt-2 flex items-center justify-between">
          <button
            type="submit"
            disabled={saving}
            className="bg-blue-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="text-red-600 hover:text-red-800 text-sm font-medium disabled:opacity-50"
          >
            {deleting ? "Deleting..." : "Delete Doctor"}
          </button>
        </div>
      </form>
    </div>
  );
}
