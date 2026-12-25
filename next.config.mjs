import checkDatabase from './scripts/lux-configure.cjs';
checkDatabase(process.env);
import withBundleAnalyzer from '@next/bundle-analyzer';

const bundleAnalyzer = withBundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Disable StrictMode to prevent double API calls during development
  reactStrictMode: false,

  // Improved static asset handling
  poweredByHeader: false, // Remove X-Powered-By header for security
  compress: true, // Enable gzip compression

  // Route the retired public retail browsing entry points to the current estimate catalog.
  async redirects() {
    return [
      {source:'/shop',destination:'/cabinets/styles',permanent:false},
      {source:'/products',destination:'/cabinets/styles',permanent:false},
      {source:'/bestsellers',destination:'/cabinets/styles',permanent:false},
      {source:'/crazy-deals',destination:'/cabinets/styles',permanent:false},
      {source:'/cart',destination:'/cabinets/estimate-cart',permanent:false},
    ];
  },

  // SEO optimizations
  trailingSlash: false, // Avoid duplicate content issues

  // Improve performance
  productionBrowserSourceMaps: false, // Disable source maps in production for better performance

  // Enable experimental features for better performance
  experimental: {
    optimizePackageImports: ['lucide-react', '@radix-ui/react-icons'],
  },

  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'picsum.photos',
      },
      {
        protocol: 'https',
        hostname: '**.cloudinary.com',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
    // Improve image optimization
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 365, // 1 year cache
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },

  // Configure logging - reduced but not silenced completely
  logging: {
    fetches: {
      fullUrl: false,
    },
  },

  // Improve development experience
  onDemandEntries: {
    // Keep pages in memory for longer during development
    maxInactiveAge: 60 * 60 * 1000,
    // Have more pages open at once
    pagesBufferLength: 5,
  },

  // Telemetry is disabled via NEXT_TELEMETRY_DISABLED environment variable
  // or by running: npx next telemetry disable
};

export default bundleAnalyzer(nextConfig);
