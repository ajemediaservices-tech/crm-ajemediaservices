import { getCrmBundle } from "@/lib/data/crm-repository";
import { CrmShell } from "@/components/CrmShell";

export const dynamic = "force-dynamic";

export default async function CrmLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const bundle = await getCrmBundle();

  return (
    <CrmShell
      mode={bundle.mode}
      currentUser={bundle.currentUser}
      team={bundle.team}
    >
      {children}
    </CrmShell>
  );
}
