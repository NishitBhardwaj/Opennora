/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: [
    "@openora/common",
    "@openora/ui",
    "@openora/utils",
    "@openora/config",
    "@openora/types",
  ],
  reactStrictMode: true,
};

export default nextConfig;
