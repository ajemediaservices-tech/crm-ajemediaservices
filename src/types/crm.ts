export type TeamRole = "backend_dev" | "frontend_admin" | "marketing_support";

export interface TeamMember {
  id: string;
  username: string;
  fullName: string;
  email: string;
  role: TeamRole;
  roleLabel: string;
  isActive: boolean;
  passwordHash?: string;
  responsibilities: string[];
  permissions: {
    viewDashboard: boolean;
    manageClients: boolean;
    lockBrief: boolean;
    manageInvoicesAndMou: boolean;
    verifyPaymentsAndOpex: boolean;
    viewRevenueAndPayroll: boolean;
  };
}

export type ClientSegment =
  | "UMKM"
  | "Perusahaan"
  | "Lembaga"
  | "Coursework"
  | "White-Label /en/";

export type CurrencyCode = "IDR" | "USD";

export type ProjectCategory =
  | "Website Build"
  | "Paket Siap Online"
  | "Aplikasi PWA/Android"
  | "Retainer Bulanan"
  | "Coursework"
  | "International /en/";

export type ProjectStage =
  | "konsultasi"
  | "penawaran_dp"
  | "brief_bahan"
  | "desain_dev"
  | "qa_launch"
  | "retainer_selesai";

export type AssetType =
  | "domain"
  | "hosting"
  | "ga4"
  | "gsc"
  | "gbp"
  | "gads"
  | "play_console";

export interface ClientAsset {
  id: string;
  clientId: string;
  assetType: AssetType;
  providerName: string;
  registeredOwnerName: string;
  collaboratorAccessOk: boolean;
  expiryDate: string | null;
  notes: string;
}

export interface Client {
  id: string;
  slug: string;
  name: string;
  picName: string;
  whatsapp: string;
  email: string;
  city: string;
  segment: ClientSegment;
  currency: CurrencyCode;
  leadSource: string;
  notes: string;
  createdAt: string;
}

export interface ProjectBrief {
  id: string;
  projectId: string;
  businessSummary: string;
  goals: string;
  designReferences: string;
  pagesAndFeatures: string;
  assetsChecklist: {
    logo: boolean;
    photos: boolean;
    copywriting: boolean;
    domain_ready: boolean;
  };
  domainPreference: string;
  targetGolive: string | null;
  isLocked: boolean;
  lockedAt: string | null;
}

export type MouStatus = "draft" | "sent" | "signed" | "bast_done";

export interface ProjectMou {
  id: string;
  projectId: string;
  mouNumber: string;
  status: MouStatus;
  scopeSummary: string;
  fileUrl: string;
  pagespeedProofUrl: string;
  signedAt: string | null;
  bastAt: string | null;
}

export type InvoiceType =
  | "dp_50"
  | "pelunasan_50"
  | "full_100"
  | "retainer"
  | "passthrough"
  | "custom";

export type InvoiceStatus = "unpaid" | "paid" | "overdue";

export interface InvoiceLineItem {
  description: string;
  amount: number | null;
}

export interface Invoice {
  id: string;
  projectId: string;
  invoiceNumber: string;
  shortCode: string;
  type: InvoiceType;
  typeLabel?: string;
  title?: string;
  description?: string;
  items?: InvoiceLineItem[];
  currency: CurrencyCode;
  amountOriginal: number;
  amountIdrNet: number;
  discountLabel: string;
  discountIdr: number;
  status: InvoiceStatus;
  dueDate: string | null;
  paidAt: string | null;
  paymentMethod: string;
  paymentInstructions?: string;
  notes?: string;
  verifiedBy: string | null;
  createdAt: string;
}

export interface PassthroughCost {
  id: string;
  projectId: string;
  description: string;
  category: string;
  amountIdr: number;
  recordedBy: string | null;
  incurredAt: string;
}

export interface OpexTransaction {
  id: string;
  type: "in_20_percent" | "expense";
  projectId: string | null;
  description: string;
  amountIdr: number;
  recordedBy: string | null;
  transactionDate: string;
}

export interface Project {
  id: string;
  clientId: string;
  title: string;
  packageName: string;
  category: ProjectCategory;
  stage: ProjectStage;
  currency: CurrencyCode;
  contractValueIdr: number;
  revisionUsed: number;
  revisionMax: number;
  leadPicId: string | null;
  dueDate: string | null;
  createdAt: string;
}

export interface CrmBundle {
  mode: "supabase" | "demo";
  currentUser: TeamMember;
  team: TeamMember[];
  clients: Client[];
  assets: ClientAsset[];
  projects: Project[];
  briefs: ProjectBrief[];
  mous: ProjectMou[];
  invoices: Invoice[];
  passthroughCosts: PassthroughCost[];
  opexTransactions: OpexTransaction[];
}
