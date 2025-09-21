import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  outputFileTracingExcludes: {
    '*': ['./supabase/**/*'],
  },
};

export default nextConfig;
