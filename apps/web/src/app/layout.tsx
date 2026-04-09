import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Doctor Discovery — Find Your Doctor",
  description: "Search and discover top-rated doctors near you. Filter by specialty, location, and availability.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">
        <header className="bg-white border-b border-gray-200">
          <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
            <a href="/" className="text-xl font-bold text-blue-600">
              DoctorDiscovery
            </a>
          </div>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
