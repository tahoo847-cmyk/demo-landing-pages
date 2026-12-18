export default {
  outputFileTracingRoot: process.cwd(),
  distDir: process.env.NODE_ENV === "development" ? ".next-dev" : ".next",
  images: { qualities: [75, 90] },
  devIndicators: false,
  poweredByHeader: false,
  experimental: { cpus: 2 }
};
