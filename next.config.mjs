/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    typedRoutes: true,
    optimizePackageImports: ["framer-motion"]
  },
  i18n: {
    locales: ["uz", "ru", "en"],
    defaultLocale: "uz",
    localeDetection: false
  }
};

export default nextConfig;

