import type {
  AssetType,
  ProjectCategory,
  ProjectStage,
  TeamMember,
  TeamRole,
} from "@/types/crm";

export const TEAM_DIRECTORY: TeamMember[] = [
  {
    id: "u-ryan",
    username: "ryan",
    fullName: "Ryan",
    email: "ryan@ajemediaservices.com",
    role: "backend_dev",
    roleLabel: "Backend Dev",
    isActive: true,
    responsibilities: [
      "Arsitektur backend, database, API, dan sistem custom (Next.js / Laravel)",
      "Pengembangan Aplikasi Web (PWA) & Android Starter (termasuk Google Play Console)",
      "Setup server/cloud hosting, keamanan, dan verifikasi QA teknis (GA4, GSC, PageSpeed)",
    ],
    permissions: {
      viewDashboard: true,
      manageClients: true,
      lockBrief: true,
      manageInvoicesAndMou: true,
      verifyPaymentsAndOpex: true,
      viewRevenueAndPayroll: true,
    },
  },
  {
    id: "u-romi",
    username: "romi",
    fullName: "Romi",
    email: "romi@ajemediaservices.com",
    role: "frontend_admin",
    roleLabel: "Frontend Dev + Administrasi",
    isActive: true,
    responsibilities: [
      "Desain UI/UX & slicing frontend (Landing Page, Portfolio, Compro, E-commerce)",
      "QA tampilan mobile & desktop serta optimasi skor PageSpeed Insights",
      "Administrasi: penerbitan /Invoice (DP 50% & Pelunasan 50%), /MoU, BAST, dan pencatatan modal & OPEX 20%",
    ],
    permissions: {
      viewDashboard: true,
      manageClients: true,
      lockBrief: true,
      manageInvoicesAndMou: true,
      verifyPaymentsAndOpex: true,
      viewRevenueAndPayroll: true,
    },
  },
  {
    id: "u-fajar",
    username: "fajar",
    fullName: "Fajar",
    email: "fajar@ajemediaservices.com",
    role: "marketing_support",
    roleLabel: "Marketing + Support Team",
    isActive: true,
    responsibilities: [
      "Handling lead dari WhatsApp (0851-1731-3583), widget #mulai, Zoom gratis, & closing",
      "Onboarding klien ke /Name & /Brief serta pengelolaan Asset Ownership Vault",
      "Support Team: koordinasi revisi (maks. 2x), layanan Maintenance, Local SEO, Google Ads, & laporan bulanan",
    ],
    permissions: {
      viewDashboard: true,
      manageClients: true,
      lockBrief: true,
      manageInvoicesAndMou: true,
      verifyPaymentsAndOpex: true,
      viewRevenueAndPayroll: true,
    },
  },
];

export const ROLE_META: Record<
  TeamRole,
  { badgeClass: string; shortLabel: string }
> = {
  backend_dev: {
    badgeClass: "bg-blue-100 text-blue-800 border-blue-200",
    shortLabel: "Backend Dev",
  },
  frontend_admin: {
    badgeClass: "bg-indigo-100 text-indigo-800 border-indigo-200",
    shortLabel: "Frontend + Admin",
  },
  marketing_support: {
    badgeClass: "bg-amber-100 text-amber-800 border-amber-200",
    shortLabel: "Marketing + Support",
  },
};

export const PROJECT_STAGES: {
  key: ProjectStage;
  label: string;
  step: number;
  description: string;
}[] = [
  {
    key: "konsultasi",
    label: "1. Konsultasi Gratis",
    step: 1,
    description: "Zoom/WA & cek kondisi website/GBP saat ini",
  },
  {
    key: "penawaran_dp",
    label: "2. Penawaran & DP 50%",
    step: 2,
    description: "MoU dikirim & menunggu pembayaran DP 50%",
  },
  {
    key: "brief_bahan",
    label: "3. Brief & Bahan",
    step: 3,
    description: "Lock /Brief, bahan konten, & registrasi domain atas nama klien",
  },
  {
    key: "desain_dev",
    label: "4. Desain & Pengembangan",
    step: 4,
    description: "Produksi oleh Romi (FE) & Ryan (BE) + maks. 2x revisi",
  },
  {
    key: "qa_launch",
    label: "5. Cek Kualitas & Meluncur",
    step: 5,
    description: "QA mobile/laptop, PageSpeed, GA4/GSC, Pelunasan 50%, & serah terima",
  },
  {
    key: "retainer_selesai",
    label: "6. Rawat & Berkembang",
    step: 6,
    description: "Selesai atau lanjut Maintenance / Local SEO / Google Ads",
  },
];

export const PACKAGE_CATALOG: {
  name: string;
  category: ProjectCategory;
  defaultPriceIdr: number;
  defaultPassthroughIdr: number;
  timelineLabel: string;
}[] = [
  {
    name: "Landing Page",
    category: "Website Build",
    defaultPriceIdr: 990000,
    defaultPassthroughIdr: 0,
    timelineLabel: "1–3 hari",
  },
  {
    name: "Portfolio",
    category: "Website Build",
    defaultPriceIdr: 1190000,
    defaultPassthroughIdr: 0,
    timelineLabel: "3–5 hari",
  },
  {
    name: "Company Profile",
    category: "Website Build",
    defaultPriceIdr: 1990000,
    defaultPassthroughIdr: 0,
    timelineLabel: "5–7 hari",
  },
  {
    name: "E-commerce (maks. 30 produk)",
    category: "Website Build",
    defaultPriceIdr: 2490000,
    defaultPassthroughIdr: 0,
    timelineLabel: "7–10 hari",
  },
  {
    name: "Website Lembaga",
    category: "Website Build",
    defaultPriceIdr: 2990000,
    defaultPassthroughIdr: 0,
    timelineLabel: "7–10 hari",
  },
  {
    name: "Website Custom",
    category: "Website Build",
    defaultPriceIdr: 4000000,
    defaultPassthroughIdr: 0,
    timelineLabel: "2–3 minggu",
  },
  {
    name: "Coursework",
    category: "Coursework",
    defaultPriceIdr: 500000,
    defaultPassthroughIdr: 0,
    timelineLabel: "1–3 hari",
  },
  {
    name: "Landing Page + .com + Hosting Small",
    category: "Paket Siap Online",
    defaultPriceIdr: 1199000,
    defaultPassthroughIdr: 350000,
    timelineLabel: "1–3 hari",
  },
  {
    name: "Portfolio + .com + Hosting Small",
    category: "Paket Siap Online",
    defaultPriceIdr: 1299000,
    defaultPassthroughIdr: 350000,
    timelineLabel: "3–5 hari",
  },
  {
    name: "Company Profile + .com + Hosting Medium",
    category: "Paket Siap Online",
    defaultPriceIdr: 2149000,
    defaultPassthroughIdr: 450000,
    timelineLabel: "5–7 hari",
  },
  {
    name: "E-commerce + .com + Hosting Medium",
    category: "Paket Siap Online",
    defaultPriceIdr: 2599000,
    defaultPassthroughIdr: 450000,
    timelineLabel: "7–10 hari",
  },
  {
    name: "Aplikasi Web (PWA)",
    category: "Aplikasi PWA/Android",
    defaultPriceIdr: 5000000,
    defaultPassthroughIdr: 0,
    timelineLabel: "2–3 minggu",
  },
  {
    name: "Android Starter",
    category: "Aplikasi PWA/Android",
    defaultPriceIdr: 11500000,
    defaultPassthroughIdr: 400000,
    timelineLabel: "5–7 minggu",
  },
  {
    name: "Maintenance Website (Bulanan)",
    category: "Retainer Bulanan",
    defaultPriceIdr: 150000,
    defaultPassthroughIdr: 0,
    timelineLabel: "Bulanan",
  },
  {
    name: "Local SEO Starter (Bulanan)",
    category: "Retainer Bulanan",
    defaultPriceIdr: 750000,
    defaultPassthroughIdr: 0,
    timelineLabel: "Min. 3 bulan",
  },
  {
    name: "Local SEO Plus (Bulanan)",
    category: "Retainer Bulanan",
    defaultPriceIdr: 1500000,
    defaultPassthroughIdr: 0,
    timelineLabel: "Min. 3 bulan",
  },
  {
    name: "SEM / Google Ads (Bulanan)",
    category: "Retainer Bulanan",
    defaultPriceIdr: 750000,
    defaultPassthroughIdr: 0,
    timelineLabel: "Bulanan",
  },
  {
    name: "EN Company Website (USD 590)",
    category: "International /en/",
    defaultPriceIdr: 9100000,
    defaultPassthroughIdr: 0,
    timelineLabel: "6–9 days",
  },
];

export const ASSET_TYPE_LABELS: Record<AssetType, string> = {
  domain: "Domain Registrar",
  hosting: "Hosting / Cloud",
  ga4: "Google Analytics 4 (GA4)",
  gsc: "Google Search Console (GSC)",
  gbp: "Google Business Profile (Maps)",
  gads: "Google Ads Account",
  play_console: "Google Play Console",
};
