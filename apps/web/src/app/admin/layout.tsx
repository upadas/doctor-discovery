import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin — DoctorDiscovery",
  robots: "noindex",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-gray-900 text-white px-6 py-4 flex items-center justify-between">
        <span className="font-bold">DoctorDiscovery Admin</span>
        <a
          href="/api/auth/signout"
          className="text-sm text-gray-400 hover:text-white transition-colors"
        >
          Sign out
        </a>
      </nav>
      <div className="max-w-6xl mx-auto px-4 py-8">{children}</div>
    </div>
  );
}
