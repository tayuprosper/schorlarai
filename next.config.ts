import { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Silence hydration warnings from browser extensions
  reactStrictMode: true,
};

export default nextConfig;
