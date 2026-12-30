import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [],
  },
  async redirects() {
    return [
      { source: '/pricing', destination: '/#services', permanent: false },
      // The old package pages now live in the 3 tiers on the homepage (Melio, 2026-12-30).
      { source: '/services/:slug*', destination: '/#services', permanent: false },
      // Link-in-bio short links (Melio, 2026-11-18): each platform tags its own traffic so
      // GHL's built-in first/latest attribution shows where a booking came from.
      { source: '/ig', destination: '/links?utm_source=instagram&utm_medium=social&utm_campaign=link_in_bio', permanent: false },
      // @egl.marketing's bio (Melio, 2026-11-20): same page, own campaign so it's counted apart from Melio's personal /ig.
      { source: '/egl-ig', destination: '/links?utm_source=instagram&utm_medium=social&utm_campaign=egl_link_in_bio', permanent: false },
      { source: '/tt', destination: '/links?utm_source=tiktok&utm_medium=social&utm_campaign=link_in_bio', permanent: false },
      { source: '/yt', destination: '/links?utm_source=youtube&utm_medium=social&utm_campaign=link_in_bio', permanent: false },
      // Die-cut QR sticker (Melio, 2026-11-19): own tag so sticker leads are counted apart.
      { source: '/st', destination: '/links?utm_source=sticker&utm_medium=print&utm_campaign=qr_sticker', permanent: false },
      // The business card QR (GHL iEmc540oEQsO) used to point at /book and its 301 is
      // cached by phones that scanned it then. GHL tags every QR scan with lc_qr_id;
      // the /card page's own Book button doesn't, so this only catches QR scans.
      {
        source: '/book',
        has: [{ type: 'query', key: 'lc_qr_id', value: 'iEmc540oEQsO' }],
        destination: '/card',
        permanent: false,
      },
      // GHL forms link their terms checkbox to /terms-and-conditions by default.
      { source: '/terms-and-conditions', destination: '/terms', permanent: true },
    ]
  },
  async headers() {
    return [
      {
        source: '/egl-references.vcf',
        headers: [{ key: 'Content-Type', value: 'text/vcard; charset=utf-8' }],
      },
      {
        source: '/melio-egl-marketing.vcf',
        headers: [{ key: 'Content-Type', value: 'text/vcard; charset=utf-8' }],
      },
      {
        source: '/((?!api|admin).*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ]
  },
}

export default nextConfig
