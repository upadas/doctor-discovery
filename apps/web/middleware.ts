export { default } from "next-auth/middleware";

export const config = {
  // Protect all /admin routes except /admin/login (NextAuth handles that exclusion automatically)
  matcher: ["/admin/((?!login).*)"],
};
