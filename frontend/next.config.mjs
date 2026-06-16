/** @type {import('next').NextConfig} */
process.env.NEXT_TELEMETRY_DISABLED = '1'

const nextConfig = {
  output: 'standalone',
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
