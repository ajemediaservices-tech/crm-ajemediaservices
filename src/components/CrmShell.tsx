"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  BriefcaseBusiness,
  Wallet,
  Rocket,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";
import { logoutAction } from "@/app/actions/auth";
import { ROLE_META } from "@/lib/constants/team";
import type { TeamMember } from "@/types/crm";

interface CrmShellProps {
  mode: "supabase" | "demo";
  currentUser: TeamMember;
  team: TeamMember[];
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: "/dashboard", label: "Main Dashboard", icon: LayoutDashboard },
  { href: "/team", label: "Team Management", icon: Users },
  { href: "/clients", label: "Client Management", icon: BriefcaseBusiness },
  { href: "/revenue", label: "Revenue Company", icon: Wallet },
];

export function CrmShell({
  mode,
  currentUser,
  children,
}: CrmShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const roleBadge = ROLE_META[currentUser.role];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#072d6b] text-white">
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-[#0b4fb8] flex items-center justify-center shadow">
            <Rocket className="h-5 w-5 text-amber-300" />
          </div>
          <div>
            <div className="text-base font-extrabold tracking-tight leading-none">
              ajemedia
            </div>
            <div className="text-[10px] tracking-[0.22em] text-blue-200 uppercase mt-1">
              CRM SERVICES
            </div>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg hover:bg-white/10"
          aria-label="Tutup menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                active
                  ? "bg-[#0b4fb8] text-white shadow-sm"
                  : "text-blue-100/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-3">
        <div className="rounded-xl bg-white/10 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-bold">{currentUser.fullName}</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-200 font-semibold">
              {roleBadge.shortLabel}
            </span>
          </div>
          <p className="text-[11px] text-blue-200/80 truncate mt-1">
            @{currentUser.username} · {currentUser.email}
          </p>
        </div>

        <form action={logoutAction}>
          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-white/10 hover:bg-red-500/80 py-2 text-xs font-semibold text-blue-100 hover:text-white transition cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Keluar / Ganti Akun</span>
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#f4f7fc]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 h-full shadow-2xl">{sidebarContent}</div>
          <div
            className="flex-1 bg-slate-900/50"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-slate-200 px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
              aria-label="Buka menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="text-xs text-slate-500 hidden sm:block">
              <span className="font-semibold text-slate-800">
                ajemedia services
              </span>{" "}
              · Skema Bagi Hasil: 20% Operasional / 80% Dibagi 3 (Lunas Penuh)
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
                mode === "supabase"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-blue-50 text-[#0b4fb8] border-blue-200"
              }`}
            >
              {mode === "supabase" ? "Supabase Live" : "Local Session Auth"}
            </span>
            <span
              className={`hidden sm:inline-flex text-[11px] font-semibold px-2.5 py-1 rounded-full border ${roleBadge.badgeClass}`}
            >
              {currentUser.fullName} · {currentUser.roleLabel}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto space-y-4">
          {mode !== "supabase" && (
            <div className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950">
              <strong>Peringatan Koneksi Database:</strong> Environment
              variable <code>NEXT_PUBLIC_SUPABASE_URL</code> /{" "}
              <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> belum terbaca di server
              ini. Aplikasi berjalan di memori sementara (data akan hilang saat
              restart/deploy). Pastikan variabel Supabase sudah dipasang di Build
              &amp; Runtime environment.
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
