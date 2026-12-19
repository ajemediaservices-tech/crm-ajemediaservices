import type { CrmBundle } from "@/types/crm";
import { hashPassword } from "@/lib/auth/password";
import { TEAM_DIRECTORY } from "@/lib/constants/team";

export function createInitialDemoBundle(): Omit<CrmBundle, "mode" | "currentUser"> {
  const defaultPasswordHash = hashPassword("admin123");
  return {
    team: TEAM_DIRECTORY.map((member) => ({
      ...member,
      passwordHash: defaultPasswordHash,
    })),
    clients: [],
    assets: [],
    projects: [],
    briefs: [],
    mous: [],
    invoices: [],
    passthroughCosts: [],
    opexTransactions: [],
  };
}
