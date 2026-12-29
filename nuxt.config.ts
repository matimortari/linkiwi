import tailwindcss from "@tailwindcss/vite"

const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "connect-src 'self' https://cloudflareinsights.com",
  "frame-src https://open.spotify.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ")

export default defineNuxtConfig({
  modules: ["@nuxt/fonts", "@nuxt/icon", "@nuxtjs/color-mode", "@nuxtjs/seo", "@pinia/nuxt", "@vueuse/motion/nuxt", "nuxt-auth-utils"],
  runtimeConfig: {
    public: {
      baseURL: process.env.NUXT_PUBLIC_BASE_URL,
    },
    session: {
      maxAge: 60 * 60 * 24 * 7, // 7 days
      cookie: { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" },
    },
  },
  typescript: { tsConfig: { include: ["../tests/app/**/*"] } },
  routeRules: {
    "/**": {
      headers: {
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
        "Referrer-Policy": "strict-origin-when-cross-origin",
        "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
        "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
        ...(process.env.NODE_ENV === "production" ? { "Content-Security-Policy": contentSecurityPolicy } : {}),
      },
    },
    "/api/**": { headers: { "Cache-Control": "no-store" } },
  },
  devServer: { host: "0.0.0.0" },
  nitro: {
    scheduledTasks: { "*/15 * * * *": ["items:scheduled-delete"] },
    devStorage: { data: { driver: "memory" } },
    experimental: { tasks: true, openAPI: true },
  },
  vite: {
    server: {
      allowedHosts: [new URL(process.env.NUXT_PUBLIC_BASE_URL!).hostname],
      ws: {
        protocol: "wss",
        host: new URL(process.env.NUXT_PUBLIC_BASE_URL!).hostname,
        port: Number(new URL(process.env.NUXT_PUBLIC_BASE_URL!).port),
      },
    },
    plugins: [tailwindcss() as any],
  },
  app: {
    head: {
      script: process.env.NODE_ENV === "production" ? [{ "src": "https://static.cloudflareinsights.com/beacon.min.js", "defer": true, "data-cf-beacon": `{"token": "${process.env.NUXT_CF_BEACON_TOKEN}"}` }] : [],
    },
  },
  css: ["~/assets/styles.css"],
  colorMode: {
    classSuffix: "",
    preference: "system",
    fallback: "light",
    storageKey: "nuxt-color-mode",
  },
  fonts: {
    processCSSVariables: true,
    families: [
      { name: "Poppins", provider: "google", weights: [300, 400, 500, 600, 700, 800] },
      { name: "Suez One", provider: "google", weights: [400] },
      { name: "JetBrains Mono", provider: "google", weights: [400] },
      { name: "Roboto", provider: "google", global: true, weights: [300, 400, 500, 600, 700, 800] },
      { name: "Noto Sans", provider: "google", global: true, weights: [300, 400, 500, 600, 700, 800] },
      { name: "Montserrat", provider: "google", global: true, weights: [300, 400, 500, 600, 700, 800] },
      { name: "Playfair Display", provider: "google", global: true, weights: [400, 500, 600, 700, 800] },
      { name: "Lora", provider: "google", global: true, weights: [400, 500, 600, 700] },
      { name: "Amarante", provider: "google", global: true, weights: [400] },
      { name: "Righteous", provider: "google", global: true, weights: [400] },
      { name: "Ribeye", provider: "google", global: true, weights: [400] },
      { name: "Ribeye Marrow", provider: "google", global: true, weights: [400] },
      { name: "Audiowide", provider: "google", global: true, weights: [400] },
      { name: "Ubuntu Mono", provider: "google", global: true, weights: [400] },
    ],
  },
  icon: {
    mode: "svg",
    serverBundle: { collections: ["mdi", "simple-icons"] },
    clientBundle: { scan: true },
  },
  ogImage: {
    enabled: false,
  },
  robots: {
    disallow: ["/admin"],
  },
  site: {
    url: process.env.NUXT_PUBLIC_BASE_URL,
    name: "LinKiwi",
  },
})
