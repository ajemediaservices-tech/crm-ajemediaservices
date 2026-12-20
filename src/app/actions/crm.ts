"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { hashPassword } from "@/lib/auth/password";
import { PACKAGE_CATALOG } from "@/lib/constants/team";
import {
  getCrmBundle,
  getDemoStore,
  resolveTeamMemberByRole,
} from "@/lib/data/crm-repository";
import {
  createShortCode,
  isUuid,
  nextUniqueDocNumber,
  slugify,
} from "@/lib/format";
import {
  normalizeInvoiceType,
  sanitizeInvoiceItems,
} from "@/lib/invoice-helpers";
import {
  createServerSupabaseClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";
import type {
  AssetType,
  ClientSegment,
  CurrencyCode,
  InvoiceStatus,
  InvoiceType,
  MouStatus,
  ProjectStage,
  TeamRole,
} from "@/types/crm";

function revalidateAllCrmPaths(slug?: string) {
  revalidatePath("/dashboard");
  revalidatePath("/team");
  revalidatePath("/clients");
  revalidatePath("/revenue");
  if (slug) {
    revalidatePath(`/clients/${slug}/name`);
    revalidatePath(`/clients/${slug}/brief`);
    revalidatePath(`/clients/${slug}/invoice`);
    revalidatePath(`/clients/${slug}/mou`);
  }
}

// ============================================================================
// TEAM MANAGEMENT CRUD
// ============================================================================

export async function createTeamMemberAction(formData: FormData) {
  const bundle = await getCrmBundle();
  if (!bundle.currentUser.permissions.verifyPaymentsAndOpex) {
    throw new Error("Hanya Ryan atau Romi yang dapat menambah anggota tim.");
  }

  const fullName = String(formData.get("fullName") ?? "").trim();
  const username = String(formData.get("username") ?? fullName)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "");
  const email =
    String(formData.get("email") ?? "").trim() ||
    `${username}@ajemediaservices.com`;
  const password = String(formData.get("password") ?? "").trim() || "admin123";
  const role = String(formData.get("role") ?? "marketing_support") as TeamRole;
  const roleLabel = String(formData.get("roleLabel") ?? "").trim();
  const responsibilitiesRaw = String(formData.get("responsibilities") ?? "");
  const responsibilities = responsibilitiesRaw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  if (!fullName || !username) return;

  if (!isSupabaseServerConfigured()) {
    const store = getDemoStore();
    if (store.team.some((m) => m.username.toLowerCase() === username)) {
      throw new Error(`Username "${username}" sudah terdaftar.`);
    }
    const member = resolveTeamMemberByRole(role, {
      id: `u-${username}-${Date.now()}`,
      username,
      fullName,
      email,
      roleLabel: roleLabel || undefined,
      isActive: true,
      responsibilities,
    });
    member.passwordHash = hashPassword(password);
    store.team.push(member);
    revalidateAllCrmPaths();
    return;
  }

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY diperlukan untuk membuat user Auth baru dari CRM."
    );
  }

  const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  const { data: createdUser, error: authErr } =
    await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

  if (authErr || !createdUser.user) {
    throw new Error(authErr?.message ?? "Gagal membuat akun auth user.");
  }

  const resolved = resolveTeamMemberByRole(role, {
    id: createdUser.user.id,
    username,
    fullName,
    email,
    roleLabel: roleLabel || undefined,
    responsibilities,
  });

  await admin.from("profiles").insert({
    id: createdUser.user.id,
    username: resolved.username,
    full_name: resolved.fullName,
    email: resolved.email,
    role: resolved.role,
    role_label: resolved.roleLabel,
    responsibilities: resolved.responsibilities,
    is_active: true,
  });

  revalidateAllCrmPaths();
}

export async function updateTeamMemberAction(formData: FormData) {
  const bundle = await getCrmBundle();
  const memberId = String(formData.get("memberId") ?? "");
  const isSelf = memberId === bundle.currentUser.id;
  if (!isSelf && !bundle.currentUser.permissions.verifyPaymentsAndOpex) {
    throw new Error("Tidak memiliki izin mengubah profil anggota lain.");
  }

  const fullName = String(formData.get("fullName") ?? "").trim();
  const username = String(formData.get("username") ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "");
  const email = String(formData.get("email") ?? "").trim();
  const role = String(formData.get("role") ?? "marketing_support") as TeamRole;
  const roleLabel = String(formData.get("roleLabel") ?? "").trim();
  const isActive = formData.get("isActive") !== "false";
  const newPassword = String(formData.get("newPassword") ?? "").trim();
  const responsibilitiesRaw = String(formData.get("responsibilities") ?? "");
  const responsibilities = responsibilitiesRaw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  if (!memberId || !fullName || !username) return;

  if (!isSupabaseServerConfigured()) {
    const store = getDemoStore();
    const target = store.team.find((m) => m.id === memberId);
    if (!target) return;

    const updated = resolveTeamMemberByRole(role, {
      id: target.id,
      username,
      fullName,
      email: email || target.email,
      roleLabel: roleLabel || undefined,
      isActive,
      responsibilities,
    });
    updated.passwordHash = newPassword
      ? hashPassword(newPassword)
      : target.passwordHash;

    const idx = store.team.findIndex((m) => m.id === memberId);
    if (idx !== -1) store.team[idx] = updated;

    revalidateAllCrmPaths();
    return;
  }

  const supabase = await createServerSupabaseClient();
  const resolved = resolveTeamMemberByRole(role, {
    id: memberId,
    username,
    fullName,
    email,
    roleLabel: roleLabel || undefined,
    isActive,
    responsibilities,
  });

  await supabase
    .from("profiles")
    .update({
      username: resolved.username,
      full_name: resolved.fullName,
      email: resolved.email,
      role: resolved.role,
      role_label: resolved.roleLabel,
      responsibilities: resolved.responsibilities,
      is_active: resolved.isActive,
    })
    .eq("id", memberId);

  if (newPassword && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const admin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );
    await admin.auth.admin.updateUserById(memberId, { password: newPassword });
  }

  revalidateAllCrmPaths();
}

export async function deleteTeamMemberAction(formData: FormData) {
  const bundle = await getCrmBundle();
  if (!bundle.currentUser.permissions.verifyPaymentsAndOpex) {
    throw new Error("Hanya Ryan atau Romi yang dapat menghapus anggota tim.");
  }

  const memberId = String(formData.get("memberId") ?? "");
  if (!memberId || memberId === bundle.currentUser.id) {
    throw new Error("Tidak dapat menghapus akun yang sedang login.");
  }

  if (!isSupabaseServerConfigured()) {
    const store = getDemoStore();
    if (store.team.length <= 1) return;
    store.team = store.team.filter((m) => m.id !== memberId);
    revalidateAllCrmPaths();
    return;
  }

  const supabase = await createServerSupabaseClient();
  await supabase.from("profiles").delete().eq("id", memberId);

  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const admin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );
    await admin.auth.admin.deleteUser(memberId);
  }

  revalidateAllCrmPaths();
}

// ============================================================================
// CLIENT & PROJECT CRUD
// ============================================================================

export interface ClientCreateState {
  error: string | null;
  success: string | null;
}

export async function createClientWithProjectAction(
  _prevState: ClientCreateState,
  formData: FormData
): Promise<ClientCreateState> {
  const name = String(formData.get("name") ?? "").trim();
  const picName = String(formData.get("picName") ?? "").trim();
  const whatsapp = String(formData.get("whatsapp") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const city = String(formData.get("city") ?? "").trim();
  const segment = (String(formData.get("segment") ?? "UMKM") ||
    "UMKM") as ClientSegment;
  const currency = (String(formData.get("currency") ?? "IDR") ||
    "IDR") as CurrencyCode;
  const leadSource = String(formData.get("leadSource") ?? "WhatsApp").trim();
  const packageName = String(
    formData.get("packageName") ?? "Company Profile"
  ).trim();
  const projectTitle =
    String(formData.get("projectTitle") ?? "").trim() ||
    `${packageName} — ${name}`;
  const customPriceRaw = Number(formData.get("contractValueIdr") ?? 0);
  const paymentScheme = String(formData.get("paymentScheme") ?? "dp_50_50");
  const dueDate = String(formData.get("dueDate") ?? "") || null;

  if (!name || !picName) {
    return { error: "Nama bisnis dan PIC wajib diisi.", success: null };
  }

  const catalogItem = PACKAGE_CATALOG.find((p) => p.name === packageName);
  const contractValueIdr =
    customPriceRaw > 0
      ? Math.round(customPriceRaw)
      : (catalogItem?.defaultPriceIdr ?? 1990000);
  const category = catalogItem?.category ?? "Website Build";
  const defaultPassthrough = catalogItem?.defaultPassthroughIdr ?? 0;

  const baseSlug = slugify(name) || `klien-${Date.now()}`;
  const bundle = await getCrmBundle();
  const slug = bundle.clients.some((c) => c.slug === baseSlug)
    ? `${baseSlug}-${Math.random().toString(36).slice(2, 5)}`
    : baseSlug;

  const now = new Date();
  const nowIso = now.toISOString();
  const ym = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}`;
  const invPrefix = nextUniqueDocNumber(
    `INV/${ym}`,
    bundle.invoices.map((i) => i.invoiceNumber)
  );
  const mouNumber = nextUniqueDocNumber(
    `MOU/AJM/${ym}`,
    bundle.mous.map((m) => m.mouNumber)
  );

  if (!isSupabaseServerConfigured()) {
    const store = getDemoStore();
    const clientId = `cli-${Date.now()}`;
    const projectId = `proj-${Date.now()}`;

    store.clients.unshift({
      id: clientId,
      slug,
      name,
      picName,
      whatsapp,
      email,
      city,
      segment,
      currency,
      leadSource,
      notes: "",
      createdAt: nowIso,
    });

    store.projects.unshift({
      id: projectId,
      clientId,
      title: projectTitle,
      packageName,
      category,
      stage: "penawaran_dp",
      currency,
      contractValueIdr,
      revisionUsed: 0,
      revisionMax: 2,
      leadPicId: bundle.currentUser.id,
      dueDate,
      createdAt: nowIso,
    });

    store.briefs.unshift({
      id: `brf-${Date.now()}`,
      projectId,
      businessSummary: "",
      goals: "",
      designReferences: "",
      pagesAndFeatures: "",
      assetsChecklist: {
        logo: false,
        photos: false,
        copywriting: false,
        domain_ready: false,
      },
      domainPreference: "",
      targetGolive: dueDate,
      isLocked: false,
      lockedAt: null,
    });

    store.mous.unshift({
      id: `mou-${Date.now()}`,
      projectId,
      mouNumber,
      status: "draft",
      scopeSummary: `${packageName}. Maksimal 2x revisi. Hak cipta & kepemilikan penuh diserahkan setelah pelunasan.`,
      fileUrl: "",
      pagespeedProofUrl: "",
      signedAt: null,
      bastAt: null,
    });

    if (paymentScheme === "dp_50_50") {
      const half = Math.round(contractValueIdr / 2);
      const rest = contractValueIdr - half;
      store.invoices.unshift(
        {
          id: `inv-${Date.now()}-2`,
          projectId,
          invoiceNumber: `${invPrefix}-FIN`,
          shortCode: createShortCode("fin"),
          type: "pelunasan_50",
          typeLabel: "",
          title: "",
          description: "",
          items: [],
          currency,
          amountOriginal: rest,
          amountIdrNet: rest,
          discountLabel: "",
          discountIdr: 0,
          status: "unpaid",
          dueDate,
          paidAt: null,
          paymentMethod: "Transfer Bank IDR",
          paymentInstructions: "",
          notes: "",
          verifiedBy: null,
          createdAt: nowIso,
        },
        {
          id: `inv-${Date.now()}-1`,
          projectId,
          invoiceNumber: `${invPrefix}-DP`,
          shortCode: createShortCode("dp"),
          type: "dp_50",
          typeLabel: "",
          title: "",
          description: "",
          items: [],
          currency,
          amountOriginal: half,
          amountIdrNet: half,
          discountLabel: "",
          discountIdr: 0,
          status: "unpaid",
          dueDate,
          paidAt: null,
          paymentMethod: "Transfer Bank IDR",
          paymentInstructions: "",
          notes: "",
          verifiedBy: null,
          createdAt: nowIso,
        }
      );
    } else if (paymentScheme !== "manual") {
      store.invoices.unshift({
        id: `inv-${Date.now()}-full`,
        projectId,
        invoiceNumber: invPrefix,
        shortCode: createShortCode("ajm"),
        type: category === "Retainer Bulanan" ? "retainer" : "full_100",
        typeLabel: "",
        title: "",
        description: "",
        items: [],
        currency,
        amountOriginal: contractValueIdr,
        amountIdrNet: contractValueIdr,
        discountLabel: "",
        discountIdr: 0,
        status: "unpaid",
        dueDate,
        paidAt: null,
        paymentMethod: "Transfer Bank IDR",
        paymentInstructions: "",
        notes: "",
        verifiedBy: null,
        createdAt: nowIso,
      });
    }

    if (defaultPassthrough > 0) {
      store.passthroughCosts.unshift({
        id: `pt-${Date.now()}`,
        projectId,
        description: `Modal Domain & Hosting (${packageName})`,
        category: "Domain & Hosting",
        amountIdr: defaultPassthrough,
        recordedBy: bundle.currentUser.id,
        incurredAt: nowIso.slice(0, 10),
      });
    }

    revalidateAllCrmPaths(slug);
    return { error: null, success: `Klien "${name}" berhasil ditambahkan.` };
  }

  const supabase = await createServerSupabaseClient();
  const actorUuid = isUuid(bundle.currentUser.id)
    ? bundle.currentUser.id
    : null;

  const { data: clientData, error: clientErr } = await supabase
    .from("clients")
    .insert({
      slug,
      name,
      pic_name: picName,
      whatsapp,
      email,
      city,
      segment,
      currency,
      lead_source: leadSource,
      created_by: actorUuid,
    })
    .select()
    .single();

  if (clientErr || !clientData) {
    return {
      error: `Gagal membuat klien: ${clientErr?.message ?? "Unknown error"}`,
      success: null,
    };
  }

  const { data: projectData, error: projErr } = await supabase
    .from("projects")
    .insert({
      client_id: clientData.id,
      title: projectTitle,
      package_name: packageName,
      category,
      stage: "penawaran_dp",
      currency,
      contract_value_idr: contractValueIdr,
      lead_pic_id: actorUuid,
      due_date: dueDate,
    })
    .select()
    .single();

  if (projErr || !projectData) {
    await supabase.from("clients").delete().eq("id", clientData.id);
    return {
      error: `Gagal membuat proyek: ${projErr?.message ?? "Unknown error"}`,
      success: null,
    };
  }

  const [briefRes, mouRes] = await Promise.all([
    supabase.from("briefs").insert({
      project_id: projectData.id,
      target_golive: dueDate,
    }),
    supabase.from("mous").insert({
      project_id: projectData.id,
      mou_number: mouNumber,
      status: "draft",
      scope_summary: `${packageName}. Maksimal 2x revisi. Hak cipta & kepemilikan penuh diserahkan setelah pelunasan.`,
    }),
  ]);

  if (briefRes.error || mouRes.error) {
    await supabase.from("clients").delete().eq("id", clientData.id);
    return {
      error: `Gagal membuat Brief/MoU: ${briefRes.error?.message ?? mouRes.error?.message}`,
      success: null,
    };
  }

  if (paymentScheme === "dp_50_50") {
    const half = Math.round(contractValueIdr / 2);
    const rest = contractValueIdr - half;
    const { error: invErr } = await supabase.from("invoices").insert([
      {
        project_id: projectData.id,
        invoice_number: `${invPrefix}-DP`,
        short_code: createShortCode("dp"),
        type: "dp_50",
        currency,
        amount_original: half,
        amount_idr_net: half,
        due_date: dueDate,
      },
      {
        project_id: projectData.id,
        invoice_number: `${invPrefix}-FIN`,
        short_code: createShortCode("fin"),
        type: "pelunasan_50",
        currency,
        amount_original: rest,
        amount_idr_net: rest,
        due_date: dueDate,
      },
    ]);
    if (invErr) {
      await supabase.from("clients").delete().eq("id", clientData.id);
      return {
        error: `Gagal membuat Invoice: ${invErr.message}`,
        success: null,
      };
    }
  } else if (paymentScheme !== "manual") {
    const { error: invErr } = await supabase.from("invoices").insert({
      project_id: projectData.id,
      invoice_number: invPrefix,
      short_code: createShortCode("ajm"),
      type: category === "Retainer Bulanan" ? "retainer" : "full_100",
      currency,
      amount_original: contractValueIdr,
      amount_idr_net: contractValueIdr,
      due_date: dueDate,
    });
    if (invErr) {
      await supabase.from("clients").delete().eq("id", clientData.id);
      return {
        error: `Gagal membuat Invoice: ${invErr.message}`,
        success: null,
      };
    }
  }

  if (defaultPassthrough > 0) {
    await supabase.from("passthrough_costs").insert({
      project_id: projectData.id,
      description: `Modal Domain & Hosting (${packageName})`,
      category: "Domain & Hosting",
      amount_idr: defaultPassthrough,
      recorded_by: actorUuid,
    });
  }

  revalidateAllCrmPaths(slug);
  return { error: null, success: `Klien "${name}" berhasil ditambahkan.` };
}

export async function updateClientAction(formData: FormData) {
  const clientId = String(formData.get("clientId") ?? "");
  const slug = String(formData.get("slug") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const picName = String(formData.get("picName") ?? "").trim();
  const whatsapp = String(formData.get("whatsapp") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const city = String(formData.get("city") ?? "").trim();
  const segment = String(formData.get("segment") ?? "UMKM") as ClientSegment;
  const currency = String(formData.get("currency") ?? "IDR") as CurrencyCode;
  const leadSource = String(formData.get("leadSource") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim();

  if (!clientId || !name || !picName) return;

  if (!isSupabaseServerConfigured()) {
    const store = getDemoStore();
    const client = store.clients.find((c) => c.id === clientId);
    if (client) {
      client.name = name;
      client.picName = picName;
      client.whatsapp = whatsapp;
      client.email = email;
      client.city = city;
      client.segment = segment;
      client.currency = currency;
      client.leadSource = leadSource;
      client.notes = notes;
    }
    revalidateAllCrmPaths(slug);
    return;
  }

  const supabase = await createServerSupabaseClient();
  await supabase
    .from("clients")
    .update({
      name,
      pic_name: picName,
      whatsapp,
      email,
      city,
      segment,
      currency,
      lead_source: leadSource,
      notes,
    })
    .eq("id", clientId);

  revalidateAllCrmPaths(slug);
}

export async function deleteClientAction(formData: FormData) {
  const clientId = String(formData.get("clientId") ?? "");
  if (!clientId) return;

  if (!isSupabaseServerConfigured()) {
    const store = getDemoStore();
    const projectIds = new Set(
      store.projects.filter((p) => p.clientId === clientId).map((p) => p.id)
    );
    store.clients = store.clients.filter((c) => c.id !== clientId);
    store.assets = store.assets.filter((a) => a.clientId !== clientId);
    store.projects = store.projects.filter((p) => p.clientId !== clientId);
    store.briefs = store.briefs.filter((b) => !projectIds.has(b.projectId));
    store.mous = store.mous.filter((m) => !projectIds.has(m.projectId));
    store.invoices = store.invoices.filter((i) => !projectIds.has(i.projectId));
    store.passthroughCosts = store.passthroughCosts.filter(
      (c) => !projectIds.has(c.projectId)
    );
    revalidateAllCrmPaths();
    redirect("/clients");
  }

  const supabase = await createServerSupabaseClient();
  await supabase.from("clients").delete().eq("id", clientId);
  revalidateAllCrmPaths();
  redirect("/clients");
}

export async function updateProjectStageAndRevisionAction(formData: FormData) {
  const projectId = String(formData.get("projectId") ?? "");
  const slug = String(formData.get("slug") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const packageName = String(formData.get("packageName") ?? "").trim();
  const contractValueIdr = Math.max(
    0,
    Math.round(Number(formData.get("contractValueIdr") ?? 0))
  );
  const dueDate = String(formData.get("dueDate") ?? "") || null;
  const stage = String(formData.get("stage") ?? "konsultasi") as ProjectStage;
  const revisionUsed = Math.max(
    0,
    Math.min(10, Number(formData.get("revisionUsed") ?? 0))
  );

  if (!isSupabaseServerConfigured()) {
    const store = getDemoStore();
    const project = store.projects.find((p) => p.id === projectId);
    if (project) {
      if (title) project.title = title;
      if (packageName) project.packageName = packageName;
      if (contractValueIdr > 0) project.contractValueIdr = contractValueIdr;
      if (formData.has("dueDate")) project.dueDate = dueDate;
      project.stage = stage;
      project.revisionUsed = revisionUsed;
    }
    revalidateAllCrmPaths(slug);
    return;
  }

  const supabase = await createServerSupabaseClient();
  const updates: Record<string, unknown> = {
    stage,
    revision_used: revisionUsed,
  };
  if (title) updates.title = title;
  if (packageName) updates.package_name = packageName;
  if (contractValueIdr > 0) updates.contract_value_idr = contractValueIdr;
  if (formData.has("dueDate")) updates.due_date = dueDate;

  await supabase.from("projects").update(updates).eq("id", projectId);
  revalidateAllCrmPaths(slug);
}

// ============================================================================
// ASSET OWNERSHIP VAULT CRUD
// ============================================================================

export async function addClientAssetAction(formData: FormData) {
  const clientId = String(formData.get("clientId") ?? "");
  const slug = String(formData.get("slug") ?? "");
  const assetType = String(formData.get("assetType") ?? "domain") as AssetType;
  const providerName = String(formData.get("providerName") ?? "").trim();
  const registeredOwnerName = String(
    formData.get("registeredOwnerName") ?? ""
  ).trim();
  const collaboratorAccessOk = formData.get("collaboratorAccessOk") === "on";
  const expiryDate = String(formData.get("expiryDate") ?? "") || null;
  const notes = String(formData.get("notes") ?? "").trim();

  if (!clientId || !registeredOwnerName) return;

  if (!isSupabaseServerConfigured()) {
    const store = getDemoStore();
    store.assets.push({
      id: `ast-${Date.now()}`,
      clientId,
      assetType,
      providerName,
      registeredOwnerName,
      collaboratorAccessOk,
      expiryDate,
      notes,
    });
    revalidateAllCrmPaths(slug);
    return;
  }

  const supabase = await createServerSupabaseClient();
  await supabase.from("client_assets").insert({
    client_id: clientId,
    asset_type: assetType,
    provider_name: providerName,
    registered_owner_name: registeredOwnerName,
    collaborator_access_ok: collaboratorAccessOk,
    expiry_date: expiryDate,
    notes,
  });

  revalidateAllCrmPaths(slug);
}

export async function toggleAssetAccessAction(formData: FormData) {
  const assetId = String(formData.get("assetId") ?? "");
  const slug = String(formData.get("slug") ?? "");
  const nextVal = formData.get("nextVal") === "true";

  if (!isSupabaseServerConfigured()) {
    const store = getDemoStore();
    const asset = store.assets.find((a) => a.id === assetId);
    if (asset) asset.collaboratorAccessOk = nextVal;
    revalidateAllCrmPaths(slug);
    return;
  }

  const supabase = await createServerSupabaseClient();
  await supabase
    .from("client_assets")
    .update({ collaborator_access_ok: nextVal })
    .eq("id", assetId);

  revalidateAllCrmPaths(slug);
}

export async function deleteAssetAction(formData: FormData) {
  const assetId = String(formData.get("assetId") ?? "");
  const slug = String(formData.get("slug") ?? "");
  if (!assetId) return;

  if (!isSupabaseServerConfigured()) {
    const store = getDemoStore();
    store.assets = store.assets.filter((a) => a.id !== assetId);
    revalidateAllCrmPaths(slug);
    return;
  }

  const supabase = await createServerSupabaseClient();
  await supabase.from("client_assets").delete().eq("id", assetId);
  revalidateAllCrmPaths(slug);
}

// ============================================================================
// BRIEF & MOU CRUD
// ============================================================================

export async function saveBriefAction(formData: FormData) {
  const projectId = String(formData.get("projectId") ?? "");
  const slug = String(formData.get("slug") ?? "");
  const businessSummary = String(formData.get("businessSummary") ?? "");
  const goals = String(formData.get("goals") ?? "");
  const designReferences = String(formData.get("designReferences") ?? "");
  const pagesAndFeatures = String(formData.get("pagesAndFeatures") ?? "");
  const domainPreference = String(formData.get("domainPreference") ?? "");
  const targetGolive = String(formData.get("targetGolive") ?? "") || null;
  const assetsChecklist = {
    logo: formData.get("checkLogo") === "on",
    photos: formData.get("checkPhotos") === "on",
    copywriting: formData.get("checkCopywriting") === "on",
    domain_ready: formData.get("checkDomainReady") === "on",
  };

  if (!isSupabaseServerConfigured()) {
    const store = getDemoStore();
    const existing = store.briefs.find((b) => b.projectId === projectId);
    if (existing) {
      existing.businessSummary = businessSummary;
      existing.goals = goals;
      existing.designReferences = designReferences;
      existing.pagesAndFeatures = pagesAndFeatures;
      existing.domainPreference = domainPreference;
      existing.targetGolive = targetGolive;
      existing.assetsChecklist = assetsChecklist;
    } else {
      store.briefs.push({
        id: `brf-${Date.now()}`,
        projectId,
        businessSummary,
        goals,
        designReferences,
        pagesAndFeatures,
        assetsChecklist,
        domainPreference,
        targetGolive,
        isLocked: false,
        lockedAt: null,
      });
    }
    revalidateAllCrmPaths(slug);
    return;
  }

  const supabase = await createServerSupabaseClient();
  await supabase.from("briefs").upsert(
    {
      project_id: projectId,
      business_summary: businessSummary,
      goals,
      design_references: designReferences,
      pages_and_features: pagesAndFeatures,
      assets_checklist: assetsChecklist,
      domain_preference: domainPreference,
      target_golive: targetGolive,
    },
    { onConflict: "project_id" }
  );

  revalidateAllCrmPaths(slug);
}

export async function toggleLockBriefAction(formData: FormData) {
  const projectId = String(formData.get("projectId") ?? "");
  const slug = String(formData.get("slug") ?? "");
  const nextLocked = formData.get("nextLocked") === "true";
  const nowIso = nextLocked ? new Date().toISOString() : null;

  if (!isSupabaseServerConfigured()) {
    const store = getDemoStore();
    const brief = store.briefs.find((b) => b.projectId === projectId);
    if (brief) {
      brief.isLocked = nextLocked;
      brief.lockedAt = nowIso;
    }
    revalidateAllCrmPaths(slug);
    return;
  }

  const supabase = await createServerSupabaseClient();
  await supabase
    .from("briefs")
    .update({ is_locked: nextLocked, locked_at: nowIso })
    .eq("project_id", projectId);

  revalidateAllCrmPaths(slug);
}

export async function updateMouAction(formData: FormData) {
  const bundle = await getCrmBundle();
  if (!bundle.currentUser.permissions.manageInvoicesAndMou) {
    throw new Error("Akses ditolak: pengelolaan MoU oleh Romi (Administrasi) atau Ryan.");
  }

  const projectId = String(formData.get("projectId") ?? "");
  const slug = String(formData.get("slug") ?? "");
  const mouNumber = String(formData.get("mouNumber") ?? "").trim();
  const status = String(formData.get("status") ?? "draft") as MouStatus;
  const scopeSummary = String(formData.get("scopeSummary") ?? "");
  const fileUrl = String(formData.get("fileUrl") ?? "").trim();
  const pagespeedProofUrl = String(
    formData.get("pagespeedProofUrl") ?? ""
  ).trim();
  const nowIso = new Date().toISOString();

  if (!isSupabaseServerConfigured()) {
    const store = getDemoStore();
    const mou = store.mous.find((m) => m.projectId === projectId);
    if (mou) {
      if (mouNumber) mou.mouNumber = mouNumber;
      mou.status = status;
      mou.scopeSummary = scopeSummary;
      mou.fileUrl = fileUrl;
      mou.pagespeedProofUrl = pagespeedProofUrl;
      if (status === "signed" && !mou.signedAt) mou.signedAt = nowIso;
      if (status === "bast_done") {
        if (!mou.signedAt) mou.signedAt = nowIso;
        mou.bastAt = nowIso;
      }
    }
    revalidateAllCrmPaths(slug);
    return;
  }

  const supabase = await createServerSupabaseClient();
  const updates: Record<string, unknown> = {
    status,
    scope_summary: scopeSummary,
    file_url: fileUrl,
    pagespeed_proof_url: pagespeedProofUrl,
  };
  if (mouNumber) updates.mou_number = mouNumber;
  if (status === "signed") updates.signed_at = nowIso;
  if (status === "bast_done") {
    updates.signed_at = nowIso;
    updates.bast_at = nowIso;
  }

  await supabase.from("mous").update(updates).eq("project_id", projectId);
  revalidateAllCrmPaths(slug);
}

// ============================================================================
// INVOICE, PASS-THROUGH & OPEX CRUD
// ============================================================================

export interface InvoiceActionState {
  error: string | null;
  success: string | null;
}

function formatSupabaseInvoiceError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("duplicate key") || lower.includes("unique")) {
    return "Nomor invoice sudah digunakan. Silakan gunakan nomor invoice lain.";
  }
  if (
    lower.includes("schema cache") ||
    lower.includes("does not exist") ||
    lower.includes("invoices_type_check")
  ) {
    return `Database Supabase perlu diperbarui terlebih dahulu (${message}). Jalankan SQL di supabase/migration_manual_invoice.sql pada Supabase SQL Editor.`;
  }
  return `Gagal menyimpan invoice: ${message}`;
}

export async function createInvoiceAction(
  _prevState: InvoiceActionState,
  formData: FormData
): Promise<InvoiceActionState> {
  const bundle = await getCrmBundle();
  if (!bundle.currentUser.permissions.manageInvoicesAndMou) {
    return {
      error:
        "Akses ditolak: hanya Romi (Administrasi) atau Ryan yang dapat menerbitkan invoice.",
      success: null,
    };
  }

  const projectId = String(formData.get("projectId") ?? "");
  const slug = String(formData.get("slug") ?? "");
  const manualNumber = String(formData.get("invoiceNumber") ?? "").trim();
  const type = normalizeInvoiceType(String(formData.get("type") ?? "custom"));
  const typeLabel = String(formData.get("typeLabel") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const items = sanitizeInvoiceItems(formData.get("itemsJson"));
  const currency = (
    String(formData.get("currency") ?? "IDR") === "USD" ? "USD" : "IDR"
  ) as CurrencyCode;
  const amountOriginal = Math.max(
    0,
    Number(formData.get("amountOriginal") ?? 0)
  );
  const rawNet = Number(formData.get("amountIdrNet") ?? 0);
  const amountIdrNet = Math.max(
    0,
    Math.round(rawNet > 0 ? rawNet : currency === "IDR" ? amountOriginal : 0)
  );
  const discountLabel = String(formData.get("discountLabel") ?? "").trim();
  const discountIdr = Math.max(
    0,
    Math.round(Number(formData.get("discountIdr") ?? 0))
  );
  const dueDate = String(formData.get("dueDate") ?? "") || null;
  const paymentMethod = String(formData.get("paymentMethod") ?? "").trim();
  const paymentInstructions = String(
    formData.get("paymentInstructions") ?? ""
  ).trim();
  const notes = String(formData.get("notes") ?? "").trim();

  const requestedStatus = String(
    formData.get("status") ?? "unpaid"
  ) as InvoiceStatus;
  const status: InvoiceStatus =
    requestedStatus === "paid" &&
    bundle.currentUser.permissions.verifyPaymentsAndOpex
      ? "paid"
      : requestedStatus === "overdue"
        ? "overdue"
        : "unpaid";

  if (!projectId) {
    return { error: "Proyek tidak ditemukan.", success: null };
  }
  if (amountOriginal <= 0 || amountIdrNet <= 0) {
    return {
      error: "Nominal tagihan dan nominal cair IDR harus lebih dari 0.",
      success: null,
    };
  }

  const now = new Date();
  const ym = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}`;
  const invNum =
    manualNumber ||
    nextUniqueDocNumber(
      `INV/${ym}`,
      bundle.invoices.map((i) => i.invoiceNumber)
    );

  if (
    bundle.invoices.some(
      (i) => i.invoiceNumber.toLowerCase() === invNum.toLowerCase()
    )
  ) {
    return {
      error: `Nomor invoice "${invNum}" sudah ada. Gunakan nomor lain.`,
      success: null,
    };
  }

  const shortCode = createShortCode("ajm");
  const nowIso = now.toISOString();

  if (!isSupabaseServerConfigured()) {
    const store = getDemoStore();
    store.invoices.unshift({
      id: `inv-${Date.now()}`,
      projectId,
      invoiceNumber: invNum,
      shortCode,
      type,
      typeLabel,
      title,
      description,
      items,
      currency,
      amountOriginal,
      amountIdrNet,
      discountLabel,
      discountIdr,
      status,
      dueDate,
      paidAt: status === "paid" ? nowIso : null,
      paymentMethod,
      paymentInstructions,
      notes,
      verifiedBy: status === "paid" ? bundle.currentUser.id : null,
      createdAt: nowIso,
    });
    revalidateAllCrmPaths(slug);
    return {
      error: null,
      success: `Invoice ${invNum} berhasil diterbitkan.`,
    };
  }

  const supabase = await createServerSupabaseClient();
  const actorUuid = isUuid(bundle.currentUser.id)
    ? bundle.currentUser.id
    : null;
  const { error } = await supabase.from("invoices").insert({
    project_id: projectId,
    invoice_number: invNum,
    short_code: shortCode,
    type,
    type_label: typeLabel,
    title,
    description,
    items,
    currency,
    amount_original: amountOriginal,
    amount_idr_net: amountIdrNet,
    discount_label: discountLabel,
    discount_idr: discountIdr,
    status,
    due_date: dueDate,
    paid_at: status === "paid" ? nowIso : null,
    payment_method: paymentMethod,
    payment_instructions: paymentInstructions,
    notes,
    verified_by: status === "paid" ? actorUuid : null,
  });

  if (error) {
    return {
      error: formatSupabaseInvoiceError(error.message),
      success: null,
    };
  }

  revalidateAllCrmPaths(slug);
  return {
    error: null,
    success: `Invoice ${invNum} berhasil diterbitkan.`,
  };
}

export async function updateInvoiceAction(
  _prevState: InvoiceActionState,
  formData: FormData
): Promise<InvoiceActionState> {
  const bundle = await getCrmBundle();
  if (!bundle.currentUser.permissions.manageInvoicesAndMou) {
    return { error: "Akses ditolak.", success: null };
  }

  const invoiceId = String(formData.get("invoiceId") ?? "");
  const slug = String(formData.get("slug") ?? "");
  const invoiceNumber = String(formData.get("invoiceNumber") ?? "").trim();
  const type = normalizeInvoiceType(String(formData.get("type") ?? "custom"));
  const typeLabel = String(formData.get("typeLabel") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const items = sanitizeInvoiceItems(formData.get("itemsJson"));
  const currency = (
    String(formData.get("currency") ?? "IDR") === "USD" ? "USD" : "IDR"
  ) as CurrencyCode;
  const amountOriginal = Math.max(
    0,
    Number(formData.get("amountOriginal") ?? 0)
  );
  const rawNet = Number(formData.get("amountIdrNet") ?? 0);
  const amountIdrNet = Math.max(
    0,
    Math.round(rawNet > 0 ? rawNet : currency === "IDR" ? amountOriginal : 0)
  );
  const discountLabel = String(formData.get("discountLabel") ?? "").trim();
  const discountIdr = Math.max(
    0,
    Math.round(Number(formData.get("discountIdr") ?? 0))
  );
  const requestedStatus = String(
    formData.get("status") ?? "unpaid"
  ) as InvoiceStatus;
  const dueDate = String(formData.get("dueDate") ?? "") || null;
  const paymentMethod = String(formData.get("paymentMethod") ?? "").trim();
  const paymentInstructions = String(
    formData.get("paymentInstructions") ?? ""
  ).trim();
  const notes = String(formData.get("notes") ?? "").trim();

  if (!invoiceId) {
    return { error: "ID invoice tidak ditemukan.", success: null };
  }
  if (!invoiceNumber) {
    return { error: "Nomor invoice tidak boleh kosong.", success: null };
  }
  if (amountOriginal <= 0 || amountIdrNet <= 0) {
    return {
      error: "Nominal tagihan dan nominal cair IDR harus lebih dari 0.",
      success: null,
    };
  }

  const existing = bundle.invoices.find((i) => i.id === invoiceId);
  if (
    bundle.invoices.some(
      (i) =>
        i.id !== invoiceId &&
        i.invoiceNumber.toLowerCase() === invoiceNumber.toLowerCase()
    )
  ) {
    return {
      error: `Nomor invoice "${invoiceNumber}" sudah digunakan invoice lain.`,
      success: null,
    };
  }

  const status: InvoiceStatus =
    requestedStatus === "paid" &&
    !bundle.currentUser.permissions.verifyPaymentsAndOpex &&
    existing?.status !== "paid"
      ? (existing?.status ?? "unpaid")
      : requestedStatus;

  const nowIso = new Date().toISOString();
  const nextPaidAt =
    status === "paid" ? (existing?.paidAt ?? nowIso) : null;

  if (!isSupabaseServerConfigured()) {
    const store = getDemoStore();
    const inv = store.invoices.find((i) => i.id === invoiceId);
    if (!inv) {
      return { error: "Invoice tidak ditemukan.", success: null };
    }
    inv.invoiceNumber = invoiceNumber;
    inv.type = type;
    inv.typeLabel = typeLabel;
    inv.title = title;
    inv.description = description;
    inv.items = items;
    inv.currency = currency;
    inv.amountOriginal = amountOriginal;
    inv.amountIdrNet = amountIdrNet;
    inv.discountLabel = discountLabel;
    inv.discountIdr = discountIdr;
    inv.status = status;
    inv.dueDate = dueDate;
    inv.paymentMethod = paymentMethod;
    inv.paymentInstructions = paymentInstructions;
    inv.notes = notes;
    inv.paidAt = nextPaidAt;
    inv.verifiedBy =
      status === "paid" ? (inv.verifiedBy ?? bundle.currentUser.id) : null;

    revalidateAllCrmPaths(slug);
    revalidatePath(`/pay/${inv.shortCode}`);
    return {
      error: null,
      success: `Perubahan invoice ${invoiceNumber} berhasil disimpan.`,
    };
  }

  const supabase = await createServerSupabaseClient();
  const actorUuid = isUuid(bundle.currentUser.id)
    ? bundle.currentUser.id
    : null;
  const { error } = await supabase
    .from("invoices")
    .update({
      invoice_number: invoiceNumber,
      type,
      type_label: typeLabel,
      title,
      description,
      items,
      currency,
      amount_original: amountOriginal,
      amount_idr_net: amountIdrNet,
      discount_label: discountLabel,
      discount_idr: discountIdr,
      status,
      due_date: dueDate,
      payment_method: paymentMethod,
      payment_instructions: paymentInstructions,
      notes,
      paid_at: nextPaidAt,
      verified_by:
        status === "paid" ? (existing?.verifiedBy ?? actorUuid) : null,
    })
    .eq("id", invoiceId);

  if (error) {
    return {
      error: formatSupabaseInvoiceError(error.message),
      success: null,
    };
  }

  revalidateAllCrmPaths(slug);
  if (existing?.shortCode) {
    revalidatePath(`/pay/${existing.shortCode}`);
  }
  return {
    error: null,
    success: `Perubahan invoice ${invoiceNumber} berhasil disimpan.`,
  };
}

export async function deleteInvoiceAction(formData: FormData) {
  const bundle = await getCrmBundle();
  if (!bundle.currentUser.permissions.manageInvoicesAndMou) {
    throw new Error("Akses ditolak.");
  }

  const invoiceId = String(formData.get("invoiceId") ?? "");
  const slug = String(formData.get("slug") ?? "");
  if (!invoiceId) return;

  if (!isSupabaseServerConfigured()) {
    const store = getDemoStore();
    store.invoices = store.invoices.filter((i) => i.id !== invoiceId);
    revalidateAllCrmPaths(slug);
    return;
  }

  const supabase = await createServerSupabaseClient();
  await supabase.from("invoices").delete().eq("id", invoiceId);
  revalidateAllCrmPaths(slug);
}

export async function markInvoicePaidAction(formData: FormData) {
  const bundle = await getCrmBundle();
  if (!bundle.currentUser.permissions.verifyPaymentsAndOpex) {
    throw new Error("Akses ditolak: verifikasi pembayaran dilakukan oleh Romi (Administrasi) atau Ryan.");
  }

  const invoiceId = String(formData.get("invoiceId") ?? "");
  const slug = String(formData.get("slug") ?? "");
  const paidIdrOverride = Number(formData.get("amountIdrNet") ?? 0);
  const nowIso = new Date().toISOString();

  if (!isSupabaseServerConfigured()) {
    const store = getDemoStore();
    const inv = store.invoices.find((i) => i.id === invoiceId);
    if (inv) {
      inv.status = "paid";
      inv.paidAt = nowIso;
      inv.verifiedBy = bundle.currentUser.id;
      if (paidIdrOverride > 0) {
        inv.amountIdrNet = Math.round(paidIdrOverride);
      }
    }
    revalidateAllCrmPaths(slug);
    return;
  }

  const supabase = await createServerSupabaseClient();
  const actorUuid = isUuid(bundle.currentUser.id)
    ? bundle.currentUser.id
    : null;
  const payload: Record<string, unknown> = {
    status: "paid",
    paid_at: nowIso,
    verified_by: actorUuid,
  };
  if (paidIdrOverride > 0) {
    payload.amount_idr_net = Math.round(paidIdrOverride);
  }

  await supabase.from("invoices").update(payload).eq("id", invoiceId);
  revalidateAllCrmPaths(slug);
}

export async function addPassthroughCostAction(formData: FormData) {
  const bundle = await getCrmBundle();
  if (!bundle.currentUser.permissions.verifyPaymentsAndOpex) {
    throw new Error("Akses ditolak: pencatatan biaya pass-through oleh Romi atau Ryan.");
  }

  const projectId = String(formData.get("projectId") ?? "");
  const slug = String(formData.get("slug") ?? "");
  const description = String(formData.get("description") ?? "").trim();
  const category = String(formData.get("category") ?? "Domain & Hosting").trim();
  const amountIdr = Math.max(0, Math.round(Number(formData.get("amountIdr") ?? 0)));

  if (!projectId || !description || amountIdr <= 0) return;

  const today = new Date().toISOString().slice(0, 10);

  if (!isSupabaseServerConfigured()) {
    const store = getDemoStore();
    store.passthroughCosts.unshift({
      id: `pt-${Date.now()}`,
      projectId,
      description,
      category,
      amountIdr,
      recordedBy: bundle.currentUser.id,
      incurredAt: today,
    });
    revalidateAllCrmPaths(slug);
    return;
  }

  const supabase = await createServerSupabaseClient();
  const actorUuid = isUuid(bundle.currentUser.id)
    ? bundle.currentUser.id
    : null;
  await supabase.from("passthrough_costs").insert({
    project_id: projectId,
    description,
    category,
    amount_idr: amountIdr,
    recorded_by: actorUuid,
    incurred_at: today,
  });

  revalidateAllCrmPaths(slug);
}

export async function deletePassthroughCostAction(formData: FormData) {
  const bundle = await getCrmBundle();
  if (!bundle.currentUser.permissions.verifyPaymentsAndOpex) {
    throw new Error("Akses ditolak.");
  }

  const costId = String(formData.get("costId") ?? "");
  const slug = String(formData.get("slug") ?? "");
  if (!costId) return;

  if (!isSupabaseServerConfigured()) {
    const store = getDemoStore();
    store.passthroughCosts = store.passthroughCosts.filter((c) => c.id !== costId);
    revalidateAllCrmPaths(slug);
    return;
  }

  const supabase = await createServerSupabaseClient();
  await supabase.from("passthrough_costs").delete().eq("id", costId);
  revalidateAllCrmPaths(slug);
}

export interface OpexActionState {
  error: string | null;
  success: string | null;
}

export async function addOpexExpenseAction(
  _prevState: OpexActionState,
  formData: FormData
): Promise<OpexActionState> {
  const bundle = await getCrmBundle();
  if (!bundle.currentUser.permissions.verifyPaymentsAndOpex) {
    return {
      error: "Akses ditolak: akun Anda tidak memiliki izin mencatat pengeluaran OPEX.",
      success: null,
    };
  }

  const description = String(formData.get("description") ?? "").trim();
  const amountIdr = Math.max(0, Math.round(Number(formData.get("amountIdr") ?? 0)));
  const transactionDate =
    String(formData.get("transactionDate") ?? "") ||
    new Date().toISOString().slice(0, 10);

  if (!description || amountIdr <= 0) {
    return {
      error: "Keterangan dan nominal (lebih dari 0) wajib diisi.",
      success: null,
    };
  }

  if (!isSupabaseServerConfigured()) {
    const store = getDemoStore();
    store.opexTransactions.unshift({
      id: `opx-${Date.now()}`,
      type: "expense",
      projectId: null,
      description,
      amountIdr,
      recordedBy: bundle.currentUser.id,
      transactionDate,
    });
    revalidateAllCrmPaths();
    return { error: null, success: "Pengeluaran OPEX berhasil dicatat." };
  }

  const supabase = await createServerSupabaseClient();
  const actorUuid = isUuid(bundle.currentUser.id)
    ? bundle.currentUser.id
    : null;
  const { error } = await supabase.from("opex_transactions").insert({
    type: "expense",
    description,
    amount_idr: amountIdr,
    recorded_by: actorUuid,
    transaction_date: transactionDate,
  });

  if (error) {
    return {
      error: `Gagal menyimpan ke Supabase: ${error.message}. Pastikan tabel profiles & policy RLS opex_transactions sudah diupdate.`,
      success: null,
    };
  }

  revalidateAllCrmPaths();
  return { error: null, success: "Pengeluaran OPEX berhasil disimpan." };
}

export async function updateOpexExpenseAction(formData: FormData) {
  const bundle = await getCrmBundle();
  if (!bundle.currentUser.permissions.verifyPaymentsAndOpex) {
    throw new Error("Akses ditolak.");
  }

  const opexId = String(formData.get("opexId") ?? "");
  const description = String(formData.get("description") ?? "").trim();
  const amountIdr = Math.max(0, Math.round(Number(formData.get("amountIdr") ?? 0)));
  const transactionDate = String(formData.get("transactionDate") ?? "");

  if (!opexId || !description || amountIdr <= 0) return;

  if (!isSupabaseServerConfigured()) {
    const store = getDemoStore();
    const row = store.opexTransactions.find((t) => t.id === opexId);
    if (row) {
      row.description = description;
      row.amountIdr = amountIdr;
      if (transactionDate) row.transactionDate = transactionDate;
    }
    revalidateAllCrmPaths();
    return;
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("opex_transactions")
    .update({
      description,
      amount_idr: amountIdr,
      transaction_date: transactionDate || undefined,
    })
    .eq("id", opexId);

  if (error) {
    throw new Error(`Gagal mengubah OPEX: ${error.message}`);
  }

  revalidateAllCrmPaths();
}

export async function deleteOpexExpenseAction(formData: FormData) {
  const bundle = await getCrmBundle();
  if (!bundle.currentUser.permissions.verifyPaymentsAndOpex) {
    throw new Error("Akses ditolak.");
  }

  const opexId = String(formData.get("opexId") ?? "");
  if (!opexId) return;

  if (!isSupabaseServerConfigured()) {
    const store = getDemoStore();
    store.opexTransactions = store.opexTransactions.filter(
      (t) => t.id !== opexId
    );
    revalidateAllCrmPaths();
    return;
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("opex_transactions")
    .delete()
    .eq("id", opexId);

  if (error) {
    throw new Error(`Gagal menghapus OPEX: ${error.message}`);
  }

  revalidateAllCrmPaths();
}
