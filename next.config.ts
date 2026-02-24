import createNextIntlPlugin from 'next-intl/plugin';
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Image optimization
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "euvxflsulcjkmgemgche.supabase.co" },
      { protocol: "https", hostname: "ui-avatars.com" },
    ],
    formats: ["image/avif", "image/webp"],
  },

  // Enable experimental features
  experimental: {
    optimizePackageImports: ["lucide-react"], // Tree-shake lucide icons
  },

  // Headers for caching
  async headers() {
    return [
      {
        source: "/:all*(svg|jpg|png|webp|avif)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
    ]
  },
};


import withBundleAnalyzer from '@next/bundle-analyzer';
import { withSentryConfig } from '@sentry/nextjs';

const bundleAnalyzer = withBundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
});

const withNextIntl = createNextIntlPlugin();

export default withSentryConfig(
  withNextIntl(bundleAnalyzer(nextConfig)),
  {
    // For all available options, see:
    // https://github.com/getsentry/sentry-webpack-plugin#options

    // Suppress source map uploading logs during build
    silent: true,
    org: "kognith",
    project: "hms-dashboard",

    // For all available options, see:
    // https://docs.sentry.io/platforms/javascript/guides/nextjs/manual-setup/

    // Higher quality sourcemaps (increases build time)
    widenClientFileUpload: true,

    // Routes browser requests to Sentry through a Next.js rewrite to circumvent ad-blockers (increases server load)
    tunnelRoute: "/monitoring",

    // Hides source maps from generated client bundles
    sourcemaps: {
      disable: false, // Default is false, but keeping structure for future overrides
    },

    // Automatically tree-shake Sentry logger statements to reduce bundle size
    disableLogger: true,
  }
);
