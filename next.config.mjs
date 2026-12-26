// NEXT_PUBLIC_ values are inlined into the browser bundle, so refuse to build
// with a Supabase personal access token (sbp_) or secret key (sb_secret_).
const supabaseBrowserKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
if (supabaseBrowserKey && /^(sbp_|sb_secret_)/.test(supabaseBrowserKey)) {
  throw new Error(
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY must be the project's publishable (sb_publishable_...) or anon key, not a personal access token or secret key.",
  );
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    cpus: 1,
    turbopackPluginRuntimeStrategy: "workerThreads",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
