/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@golden-ages/common', '@golden-ages/db'],
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
          {
            key: 'Content-Security-Policy',
            // Note: adjust CSP as needed if loading external scripts/fonts (e.g. google fonts)
            value: "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: https:; connect-src 'self' https:;",
          },
        ],
      },
    ];
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  webpack: (config, { isServer }) => {
    // Handle optional email provider dependencies
    // These are only needed if the specific provider is used
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        '@sendgrid/mail': false,
        '@aws-sdk/client-ses': false,
      };
    }

    // Ignore optional dependencies that may not be installed
    const existingExternals = Array.isArray(config.externals)
      ? config.externals
      : config.externals
        ? [config.externals]
        : [];

    config.externals = [
      ...existingExternals,
      {
        '@sendgrid/mail': '@sendgrid/mail',
        '@aws-sdk/client-ses': '@aws-sdk/client-ses',
      },
    ];

    return config;
  },
};

module.exports = nextConfig;

