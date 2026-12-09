/** @type {import('next').NextConfig} */
const nextConfig = {
  // `next build` and `next dev` both write to .next by default, so running a
  // build while the dev server is up corrupts the running server's chunks.
  // Builds get their own directory unless one is set explicitly.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // arc.bconclub.com/editr is the short link to the Editr dashboard; the session gate still applies.
  async redirects() {
    return [
      { source: "/editr", destination: "/dashboard/editr", permanent: false },
      // Cars Live client demo (public/reports/carslive). /castlive is the spoken-aloud misspelling.
      { source: "/carslive", destination: "/reports/carslive", permanent: false },
      { source: "/castlive", destination: "/reports/carslive", permanent: false },
      // Cars Live app page, panel and Android demo build.
      { source: "/carslive/app", destination: "/reports/carslive/app.html", permanent: false },
      { source: "/carslive/panel", destination: "/reports/carslive/panel.html", permanent: false },
      { source: "/carslive/apk", destination: "/reports/carslive/carslive.apk", permanent: false },
      // carslive.bconclub.com opens the panel; /app and /apk are the phone app and its download.
      { source: "/", has: [{ type: "host", value: "carslive.bconclub.com" }], destination: "/reports/carslive/panel.html", permanent: false },
      { source: "/app", has: [{ type: "host", value: "carslive.bconclub.com" }], destination: "/reports/carslive/app.html", permanent: false },
      { source: "/apk", has: [{ type: "host", value: "carslive.bconclub.com" }], destination: "/reports/carslive/carslive.apk", permanent: false },
      // genieassure.bconclub.com: test address for the Genie Assure campaign page.
      { source: "/", has: [{ type: "host", value: "genieassure.bconclub.com" }], destination: "/reports/genieassure", permanent: false },
    ];
  },
  // arc.bconclub.com/reports/<slug> is a client market report, static files in public/reports
  // (scripts/publish-report.mjs). Public on purpose: it is sent to the business by link.
  async rewrites() {
    return [
      { source: "/reports/:slug", destination: "/reports/:slug/index.html" },
      { source: "/reports/:slug/", destination: "/reports/:slug/index.html" },
    ];
  },
};

export default nextConfig;
