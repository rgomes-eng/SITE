/** @type {import('next').NextConfig} */
const nextConfig = {
  // Performance optimizations
  experimental: {
    optimizeCss: true,
    optimizePackageImports: ['react-icons'],
  },
  
  // Image optimization
  images: {
    formats: ['image/webp', 'image/avif'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.supabase.co',
        port: '',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
  
  // Security headers
  headers: async () => [
    {
      source: '/(.*)',
      headers: [
        {
          key: 'X-Frame-Options',
          value: 'DENY',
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
          key: 'Permissions-Policy',
          value: 'camera=(), microphone=(), geolocation=()',
        },
      ],
    },
  ],
  
  // Compression
  compress: true,
  
  // Powered by header removal
  poweredByHeader: false,

  // Static generation
  generateEtags: false,

  // Canonical host & legacy path redirects
  redirects: async () => [
    {
      source: '/:path*',
      has: [{ type: 'host', value: 'rgomesengenharia.com' }],
      destination: 'https://www.rgomesengenharia.com/:path*',
      permanent: true,
    },
    {
      source: '/tecnologia',
      destination: '/servicos/tecnologia',
      permanent: true,
    },
  ],

  // Backward-compatible rewrites for legacy image URLs (e.g., stored in Supabase)
  rewrites: async () => [
    { source: '/illustrations/SITE_Residencial3_16x9.png', destination: '/illustrations/residencial-destaque.webp' },
    { source: '/illustrations/SITE_Tecnologia_Infra.png', destination: '/illustrations/tecnologia-infra.webp' },
    { source: '/illustrations/SITE_OBRAGRANDE2.png', destination: '/illustrations/obra-grande.webp' },
    { source: '/illustrations/Reforma_Fachada.png', destination: '/illustrations/reforma-fachada.webp' },
    { source: '/illustrations/SITE_ManutençãoShopping.png', destination: '/illustrations/manutencao-shopping.webp' },
    { source: '/illustrations/SITE_Manutenção.png', destination: '/illustrations/manutencao-shopping.webp' },
    { source: '/illustrations/SITE_Gestão2.png', destination: '/illustrations/gestao-projetos.webp' },
    { source: '/illustrations/HomeNight.png', destination: '/illustrations/home-night.webp' },
    { source: '/illustrations/CampoObrasPagInicial.png', destination: '/illustrations/campo-obras.webp' },
    { source: '/illustrations/Secretária.png', destination: '/illustrations/secretaria.webp' },
    { source: '/backgrounds/BIM_OFFICE_BG.png', destination: '/backgrounds/bim-office.webp' },
  ],
  
  // Build optimizations
  // swcMinify is now default in Next.js
  
  // Environment variables
  env: {
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  },
}

module.exports = nextConfig
