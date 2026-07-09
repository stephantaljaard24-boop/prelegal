import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  // Emit `/login.html` -> `/login/index.html` so FastAPI's StaticFiles
  // (which resolves directories to their index.html) can serve every
  // route without a custom rewrite/fallback layer.
  trailingSlash: true,
};

export default nextConfig;
