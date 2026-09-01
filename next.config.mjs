/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    // يتجاهل أخطاء TypeScript أثناء الـ Build
    ignoreBuildErrors: true,
  },
  eslint: {
    // يتجاهل أخطاء ESLint أثناء الـ Build
    ignoreDuringBuilds: true,
  },
};

module.exports = nextConfig;
