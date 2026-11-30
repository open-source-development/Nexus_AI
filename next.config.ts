import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  /**
   * Next.js blocks cross-origin requests to dev-only assets by default, and it
   * only allows `localhost` and the hostname the server was started with.
   * Opening http://127.0.0.1:3000 therefore breaks hydration and HMR: the page
   * renders server-side but no client component ever becomes interactive.
   *
   * These are the loopback addresses developers actually type, so they are
   * allowed explicitly. The scheme and port are ignored by the matcher.
   */
  allowedDevOrigins: ["127.0.0.1", "localhost", "0.0.0.0", "[::1]"],
  /**
   * The dev overlay is a fixed-position pill pinned to a viewport corner. When
   * the page is scrolled to the bottom, every corner lands on the universal
   * footer credit strip, so the route badge sat on top of "CodedBy:".
   *
   * Compile and runtime errors still surface in the terminal, the browser
   * console and the route-level error boundary — only the floating badge is
   * hidden.
   *
   * Note: this does not hide Next.js's separate "Insights" badge, which is the
   * security advisory notice for the installed Next.js version and disappears
   * only once Next.js is upgraded to a patched release.
   */
  devIndicators: false,
};

export default nextConfig;
