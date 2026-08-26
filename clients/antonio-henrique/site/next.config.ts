import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // O monorepo tem lockfile na raiz; fixa a raiz neste projeto.
  turbopack: { root: path.resolve(__dirname) },
};

export default nextConfig;
