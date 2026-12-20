import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth/token";
import { TEAM_DIRECTORY } from "@/lib/constants/team";
import { createInitialDemoBundle } from "@/lib/data/demo-seed";
import { sanitizeInvoiceItems } from "@/lib/invoice-helpers";
import {
  createServerSupabaseClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";
import type {
  Client,
  ClientAsset,
  CrmBundle,
  Invoice,
  OpexTransaction,
  PassthroughCost,
  Project,
  ProjectBrief,
  ProjectMou,
  TeamMember,
  TeamRole,
} from "@/types/crm";

type DemoStore = Omit<CrmBundle, "mode" | "currentUser">;

const globalForDemo = globalThis as unknown as {
  __ajmDemoStore?: DemoStore;
};

export function getDemoStore(): DemoStore {
  if (!globalForDemo.__ajmDemoStore) {
    globalForDemo.__ajmDemoStore = createInitialDemoBundle();
  }
  return globalForDemo.__ajmDemoStore;
}

export function resolveTeamMemberByRole(
  role: TeamRole,
  overrides?: {
    id?: string;
    username?: string;
    fullName?: string;
    email?: string;
    roleLabel?: string;
    isActive?: boolean;
    responsibilities?: string[];
  }
): TeamMember {
  const template =
    TEAM_DIRECTORY.find((m) => m.role === role) ?? TEAM_DIRECTORY[0];
  return {
    ...template,
    id: overrides?.id ?? template.id,
    username:
      overrides?.username ??
      overrides?.fullName?.toLowerCase() ??
      template.username,
    fullName: overrides?.fullName ?? template.fullName,
    email: overrides?.email ?? template.email,
    roleLabel: overrides?.roleLabel ?? template.roleLabel,
    isActive: overrides?.isActive ?? true,
    responsibilities:
      overrides?.responsibilities && overrides.responsibilities.length > 0
        ? overrides.responsibilities
        : template.responsibilities,
  };
}

export async function getCrmBundle(): Promise<CrmBundle> {
  if (!isSupabaseServerConfigured()) {
    const store = getDemoStore();
    const cookieStore = await cookies();
    const rawSession = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    const session = await verifySessionToken(rawSession);
    const currentUser =
      (session
        ? store.team.find((t) => t.id === session.userId && t.isActive)
        : null) ??
      store.team.find((t) => t.isActive) ??
      store.team[0];
    return {
      mode: "demo",
      currentUser,
      ...store,
    };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [
    profilesRes,
    clientsRes,
    assetsRes,
    projectsRes,
    briefsRes,
    mousRes,
    invoicesRes,
    passthroughRes,
    opexRes,
  ] = await Promise.all([
    supabase.from("profiles").select("*").order("full_name"),
    supabase.from("clients").select("*").order("created_at", { ascending: false }),
    supabase.from("client_assets").select("*").order("created_at"),
    supabase.from("projects").select("*").order("created_at", { ascending: false }),
    supabase.from("briefs").select("*"),
    supabase.from("mous").select("*"),
    supabase.from("invoices").select("*").order("created_at", { ascending: false }),
    supabase.from("passthrough_costs").select("*").order("incurred_at", { ascending: false }),
    supabase.from("opex_transactions").select("*").order("transaction_date", { ascending: false }),
  ]);

  const team: TeamMember[] =
    profilesRes.data && profilesRes.data.length > 0
      ? profilesRes.data.map((row) =>
          resolveTeamMemberByRole(row.role as TeamRole, {
            id: row.id,
            username: row.username,
            fullName: row.full_name,
            email: row.email,
            roleLabel: row.role_label,
            isActive: row.is_active,
            responsibilities: Array.isArray(row.responsibilities)
              ? row.responsibilities
              : undefined,
          })
        )
      : TEAM_DIRECTORY;

  const currentUser =
    team.find((m) => m.id === user?.id) ??
    team.find((m) => m.email === user?.email) ??
    team[0];

  const clients: Client[] = (clientsRes.data ?? []).map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    picName: r.pic_name,
    whatsapp: r.whatsapp,
    email: r.email,
    city: r.city,
    segment: r.segment,
    currency: r.currency,
    leadSource: r.lead_source,
    notes: r.notes,
    createdAt: r.created_at,
  }));

  const assets: ClientAsset[] = (assetsRes.data ?? []).map((r) => ({
    id: r.id,
    clientId: r.client_id,
    assetType: r.asset_type,
    providerName: r.provider_name,
    registeredOwnerName: r.registered_owner_name,
    collaboratorAccessOk: r.collaborator_access_ok,
    expiryDate: r.expiry_date,
    notes: r.notes,
  }));

  const projects: Project[] = (projectsRes.data ?? []).map((r) => ({
    id: r.id,
    clientId: r.client_id,
    title: r.title,
    packageName: r.package_name,
    category: r.category,
    stage: r.stage,
    currency: r.currency,
    contractValueIdr: Number(r.contract_value_idr ?? 0),
    revisionUsed: Number(r.revision_used ?? 0),
    revisionMax: Number(r.revision_max ?? 2),
    leadPicId: r.lead_pic_id,
    dueDate: r.due_date,
    createdAt: r.created_at,
  }));

  const briefs: ProjectBrief[] = (briefsRes.data ?? []).map((r) => ({
    id: r.id,
    projectId: r.project_id,
    businessSummary: r.business_summary,
    goals: r.goals,
    designReferences: r.design_references,
    pagesAndFeatures: r.pages_and_features,
    assetsChecklist: r.assets_checklist ?? {
      logo: false,
      photos: false,
      copywriting: false,
      domain_ready: false,
    },
    domainPreference: r.domain_preference,
    targetGolive: r.target_golive,
    isLocked: Boolean(r.is_locked),
    lockedAt: r.locked_at,
  }));

  const mous: ProjectMou[] = (mousRes.data ?? []).map((r) => ({
    id: r.id,
    projectId: r.project_id,
    mouNumber: r.mou_number,
    status: r.status,
    scopeSummary: r.scope_summary,
    fileUrl: r.file_url,
    pagespeedProofUrl: r.pagespeed_proof_url,
    signedAt: r.signed_at,
    bastAt: r.bast_at,
  }));

  const invoices: Invoice[] = (invoicesRes.data ?? []).map((r) => ({
    id: r.id,
    projectId: r.project_id,
    invoiceNumber: r.invoice_number,
    shortCode: r.short_code,
    type: r.type,
    typeLabel: r.type_label ?? "",
    title: r.title ?? "",
    description: r.description ?? "",
    items: sanitizeInvoiceItems(r.items),
    currency: r.currency,
    amountOriginal: Number(r.amount_original ?? 0),
    amountIdrNet: Number(r.amount_idr_net ?? 0),
    discountLabel: r.discount_label ?? "",
    discountIdr: Number(r.discount_idr ?? 0),
    status: r.status,
    dueDate: r.due_date,
    paidAt: r.paid_at,
    paymentMethod: r.payment_method ?? "",
    paymentInstructions: r.payment_instructions ?? "",
    notes: r.notes ?? "",
    verifiedBy: r.verified_by,
    createdAt: r.created_at,
  }));

  const passthroughCosts: PassthroughCost[] = (passthroughRes.data ?? []).map(
    (r) => ({
      id: r.id,
      projectId: r.project_id,
      description: r.description,
      category: r.category,
      amountIdr: Number(r.amount_idr ?? 0),
      recordedBy: r.recorded_by,
      incurredAt: r.incurred_at,
    })
  );

  const opexTransactions: OpexTransaction[] = (opexRes.data ?? []).map((r) => ({
    id: r.id,
    type: r.type,
    projectId: r.project_id,
    description: r.description,
    amountIdr: Number(r.amount_idr ?? 0),
    recordedBy: r.recorded_by,
    transactionDate: r.transaction_date,
  }));

  return {
    mode: "supabase",
    currentUser,
    team,
    clients,
    assets,
    projects,
    briefs,
    mous,
    invoices,
    passthroughCosts,
    opexTransactions,
  };
}
