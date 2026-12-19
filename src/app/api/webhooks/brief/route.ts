import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { PACKAGE_CATALOG } from "@/lib/constants/team";
import { getDemoStore } from "@/lib/data/crm-repository";
import { createShortCode, slugify } from "@/lib/format";
import { isSupabaseServerConfigured } from "@/lib/supabase/server";

/**
 * Webhook opsional untuk menerima pengiriman form /brief/ dari ajemediaservices.com
 * Header: x-ajemedia-secret: <CRM_BRIEF_WEBHOOK_SECRET>
 */
export async function POST(request: Request) {
  const expectedSecret = process.env.CRM_BRIEF_WEBHOOK_SECRET;
  if (expectedSecret) {
    const provided = request.headers.get("x-ajemedia-secret");
    if (provided !== expectedSecret) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const body = await request.json().catch(() => null);
  if (!body || !body.name || !body.picName) {
    return NextResponse.json(
      { error: "Payload wajib memiliki field name dan picName" },
      { status: 400 }
    );
  }

  const name = String(body.name).trim();
  const picName = String(body.picName).trim();
  const packageName = String(body.packageName ?? "Company Profile").trim();
  const catalogItem = PACKAGE_CATALOG.find((p) => p.name === packageName);
  const contractValueIdr = catalogItem?.defaultPriceIdr ?? 1990000;
  const category = catalogItem?.category ?? "Website Build";
  const slug = `${slugify(name) || "klien"}-${Math.random().toString(36).slice(2, 5)}`;

  if (!isSupabaseServerConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const store = getDemoStore();
    const clientId = `cli-${Date.now()}`;
    const projectId = `proj-${Date.now()}`;
    const nowIso = new Date().toISOString();

    store.clients.unshift({
      id: clientId,
      slug,
      name,
      picName,
      whatsapp: String(body.whatsapp ?? ""),
      email: String(body.email ?? ""),
      city: String(body.city ?? ""),
      segment: "UMKM",
      currency: "IDR",
      leadSource: "Website /brief/",
      notes: String(body.notes ?? ""),
      createdAt: nowIso,
    });

    store.projects.unshift({
      id: projectId,
      clientId,
      title: `${packageName} — ${name}`,
      packageName,
      category,
      stage: "konsultasi",
      currency: "IDR",
      contractValueIdr,
      revisionUsed: 0,
      revisionMax: 2,
      leadPicId: "u-fajar",
      dueDate: null,
      createdAt: nowIso,
    });

    store.briefs.unshift({
      id: `brf-${Date.now()}`,
      projectId,
      businessSummary: String(body.businessSummary ?? ""),
      goals: String(body.goals ?? ""),
      designReferences: String(body.designReferences ?? ""),
      pagesAndFeatures: String(body.pagesAndFeatures ?? ""),
      assetsChecklist: {
        logo: false,
        photos: false,
        copywriting: false,
        domain_ready: false,
      },
      domainPreference: String(body.domainPreference ?? ""),
      targetGolive: null,
      isLocked: false,
      lockedAt: null,
    });

    return NextResponse.json({ ok: true, mode: "demo", slug, shortCode: createShortCode() });
  }

  const adminClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  const { data: clientData, error: clientErr } = await adminClient
    .from("clients")
    .insert({
      slug,
      name,
      pic_name: picName,
      whatsapp: String(body.whatsapp ?? ""),
      email: String(body.email ?? ""),
      city: String(body.city ?? ""),
      segment: "UMKM",
      currency: "IDR",
      lead_source: "Website /brief/",
    })
    .select()
    .single();

  if (clientErr || !clientData) {
    return NextResponse.json({ error: clientErr?.message }, { status: 500 });
  }

  const { data: projData } = await adminClient
    .from("projects")
    .insert({
      client_id: clientData.id,
      title: `${packageName} — ${name}`,
      package_name: packageName,
      category,
      stage: "konsultasi",
      currency: "IDR",
      contract_value_idr: contractValueIdr,
    })
    .select()
    .single();

  if (projData) {
    await adminClient.from("briefs").insert({
      project_id: projData.id,
      business_summary: String(body.businessSummary ?? ""),
      goals: String(body.goals ?? ""),
      design_references: String(body.designReferences ?? ""),
      pages_and_features: String(body.pagesAndFeatures ?? ""),
      domain_preference: String(body.domainPreference ?? ""),
    });
  }

  return NextResponse.json({ ok: true, mode: "supabase", slug });
}
