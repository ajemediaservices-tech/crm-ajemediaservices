import { redirect } from "next/navigation";

export default async function ClientSlugRootPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  redirect(`/clients/${slug}/name`);
}
