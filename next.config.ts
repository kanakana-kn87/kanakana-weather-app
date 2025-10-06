import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    OPEN_WEATHER_API_KEY: process.env.OPEN_WEATHER_API_KEY,
  },
  /* config options here */
};

export default nextConfig;
