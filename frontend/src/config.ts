export const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";
export const frontendUrl = import.meta.env.VITE_FRONTEND_URL || "http://localhost:3001";

export const supabase = {
  enabled: Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY),
  projectUrl: import.meta.env.VITE_SUPABASE_URL || "",
  anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || "",
  usage: {
    purpose: "Upload and serve hero, artist, and event media assets.",
    uploadEndpoints: ["hero-media", "artists", "events"],
    bucketName: "uploads",
    publicAccess: true,
  },
};

export const routes = [
  {
    path: "/",
    name: "HomePage",
    components: ["Hero", "About", "Artists", "Events"],
  },
  {
    path: "/events",
    name: "EventsPage",
    backendEndpoint: `${backendUrl}/api/v1/events/`,
  },
  {
    path: "/about",
    name: "AboutPage",
  },
  {
    path: "/contact",
    name: "ContactPage",
    formFields: ["name", "email", "message"],
    backendEndpoint: `${backendUrl}/api/v1/contact/`,
    fetchMethod: "POST",
  },
];

export const adminPanel = {
  description: "Admin panel for managing hero media, artists, events, and visitor messages.",
  sections: [
    {
      name: "HeroMedia",
      type: "video_or_image",
      uploadEndpoint: `${backendUrl}/api/v1/hero-media/`,
      storage: "cloudflare-r2",
    },
    {
      name: "Artists",
      endpoints: {
        create: `${backendUrl}/api/v1/artists/`,
        read: `${backendUrl}/api/v1/artists/`,
        update: `${backendUrl}/api/v1/artists/{id}/`,
        delete: `${backendUrl}/api/v1/artists/{id}/`,
      },
      imageStorage: "cloudflare-r2",
    },
    {
      name: "Events",
      endpoints: {
        create: `${backendUrl}/api/v1/events/`,
        read: `${backendUrl}/api/v1/events/`,
        update: `${backendUrl}/api/v1/events/{id}/`,
        delete: `${backendUrl}/api/v1/events/{id}/`,
      },
      imageStorage: "cloudflare-r2",
    },
  ],
};

export const globalRules = {
  corsPolicy: {
    allowedOrigins: [frontendUrl],
    methods: ["GET", "POST", "PUT", "DELETE"],
  },
  security: {
    useJWT: true,
    csrfProtection: false,
  },
  uiPolicy: {
    designResponsiveness: "always_mobile_friendly",
  },
  networkPolicy: {
    enforceHTTPS: true,
  },
};

const config = {
  apiUrl: `${backendUrl}/api/v1`,
  backendUrl,
  isProduction: import.meta.env.PROD,
};

export default config;

