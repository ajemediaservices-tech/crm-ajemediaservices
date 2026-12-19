import { notFound } from "next/navigation";
import { getCrmBundle } from "@/lib/data/crm-repository";

export async function getClientContext(slug: string) {
  const bundle = await getCrmBundle();
  const client = bundle.clients.find((c) => c.slug === slug);
  if (!client) {
    notFound();
  }

  const projects = bundle.projects.filter((p) => p.clientId === client.id);
  const primaryProject = projects[0] ?? null;
  const assets = bundle.assets.filter((a) => a.clientId === client.id);
  const brief = primaryProject
    ? bundle.briefs.find((b) => b.projectId === primaryProject.id) ?? null
    : null;
  const mou = primaryProject
    ? bundle.mous.find((m) => m.projectId === primaryProject.id) ?? null
    : null;
  const invoices = primaryProject
    ? bundle.invoices.filter((i) => i.projectId === primaryProject.id)
    : [];
  const passthroughCosts = primaryProject
    ? bundle.passthroughCosts.filter((c) => c.projectId === primaryProject.id)
    : [];

  return {
    bundle,
    client,
    projects,
    primaryProject,
    assets,
    brief,
    mou,
    invoices,
    passthroughCosts,
  };
}
