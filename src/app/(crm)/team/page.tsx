import { Check, Pencil, Plus, Shield, Trash2, UserCheck, X } from "lucide-react";
import {
  createTeamMemberAction,
  deleteTeamMemberAction,
  updateTeamMemberAction,
} from "@/app/actions/crm";
import { ROLE_META } from "@/lib/constants/team";
import { getCrmBundle } from "@/lib/data/crm-repository";
import { calculateCompanyRevenue } from "@/lib/finance/calculateSplit";
import { formatIdr } from "@/lib/format";

export default async function TeamPage() {
  const bundle = await getCrmBundle();
  const revenue = calculateCompanyRevenue(
    bundle.projects,
    bundle.invoices,
    bundle.passthroughCosts
  );

  const shareByRole: Record<string, number> = {
    backend_dev: revenue.totalRyanIdr,
    frontend_admin: revenue.totalRomiIdr,
    marketing_support: revenue.totalFajarIdr,
  };

  const canManageTeam = bundle.currentUser.permissions.verifyPaymentsAndOpex;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Team Management
        </h1>
        <p className="text-sm text-slate-500">
          Kelola akun login anggota tim (username = nama, password default{" "}
          <code>admin123</code>), peran, serta matriks hak akses (RBAC).
        </p>
      </div>

      {/* Create Team Member */}
      {canManageTeam && (
        <details className="rounded-2xl bg-white border border-slate-200 shadow-xs group">
          <summary className="px-5 py-4 cursor-pointer list-none flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0b4fb8]">
              <Plus className="h-4 w-4" />
              <span>Tambah Anggota Tim Baru</span>
            </div>
            <span className="text-xs text-slate-400 group-open:hidden">
              Klik untuk menambah akun tim
            </span>
          </summary>

          <form
            action={createTeamMemberAction}
            className="px-5 pb-5 pt-2 border-t border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-4"
          >
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Nama Lengkap *
              </label>
              <input
                name="fullName"
                required
                placeholder="Contoh: Budi"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Username Login *
              </label>
              <input
                name="username"
                required
                placeholder="budi"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Password Awal
              </label>
              <input
                name="password"
                defaultValue="admin123"
                required
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Email
              </label>
              <input
                name="email"
                type="email"
                placeholder="budi@ajemediaservices.com"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Role Sistem (RBAC)
              </label>
              <select
                name="role"
                defaultValue="marketing_support"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
              >
                <option value="backend_dev">Backend Dev (Full Access)</option>
                <option value="frontend_admin">
                  Frontend Dev + Administrasi (Finance & Admin)
                </option>
                <option value="marketing_support">
                  Marketing + Support Team (Sales & Client)
                </option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Label Jabatan (Opsional)
              </label>
              <input
                name="roleLabel"
                placeholder="Contoh: Content & SEO"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>

            <div className="md:col-span-3">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Daftar Tanggung Jawab (1 baris per poin)
              </label>
              <textarea
                name="responsibilities"
                rows={2}
                placeholder="Kelola artikel SEO lokal&#10;Optimasi konten Instagram"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>

            <div className="md:col-span-3 flex justify-end">
              <button
                type="submit"
                className="rounded-xl bg-[#0b4fb8] hover:bg-[#072d6b] text-white text-xs font-bold px-5 py-2.5 cursor-pointer"
              >
                Simpan Anggota Tim
              </button>
            </div>
          </form>
        </details>
      )}

      {/* Team Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {bundle.team.map((member) => {
          const meta = ROLE_META[member.role];
          const memberShare = shareByRole[member.role] ?? 0;
          const isCurrent = member.id === bundle.currentUser.id;
          const leadCount = bundle.projects.filter(
            (p) => p.leadPicId === member.id
          ).length;
          const canEditThis = isCurrent || canManageTeam;

          return (
            <div
              key={member.id}
              className={`rounded-2xl bg-white border p-5 shadow-xs flex flex-col justify-between gap-4 ${
                isCurrent
                  ? "border-[#0b4fb8] ring-2 ring-[#0b4fb8]/10"
                  : "border-slate-200"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-extrabold text-slate-900">
                        {member.fullName}
                      </h2>
                      {isCurrent && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#0b4fb8] text-white">
                          Anda
                        </span>
                      )}
                      {!member.isActive && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-600">
                          Nonaktif
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">
                      @{member.username} · {member.email}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${meta.badgeClass}`}
                  >
                    {member.roleLabel}
                  </span>
                </div>

                <div className="border-t border-slate-100 pt-3">
                  <div className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-2">
                    Tanggung Jawab Utama
                  </div>
                  <ul className="space-y-1.5">
                    {member.responsibilities.map((item) => (
                      <li
                        key={item}
                        className="text-xs text-slate-700 flex items-start gap-2"
                      >
                        <UserCheck className="h-3.5 w-3.5 text-[#0b4fb8] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="space-y-3">
                <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 flex items-center justify-between">
                  <div>
                    <div className="text-[11px] text-slate-500">
                      Akumulasi Gaji Lunas (80% ÷ 3)
                    </div>
                    <div className="text-base font-extrabold text-slate-900">
                      {formatIdr(memberShare)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] text-slate-500">PIC Proyek</div>
                    <div className="text-sm font-bold text-[#0b4fb8]">
                      {leadCount} proyek
                    </div>
                  </div>
                </div>

                {canEditThis && (
                  <details className="rounded-xl border border-slate-200 bg-slate-50/70">
                    <summary className="px-3 py-2 cursor-pointer list-none flex items-center justify-between text-xs font-semibold text-slate-700 hover:text-[#0b4fb8]">
                      <span className="inline-flex items-center gap-1.5">
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Edit Profil & Password</span>
                      </span>
                    </summary>
                    <form
                      action={updateTeamMemberAction}
                      className="p-3 pt-2 border-t border-slate-200 space-y-2.5 text-xs"
                    >
                      <input type="hidden" name="memberId" value={member.id} />
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                            Nama
                          </label>
                          <input
                            name="fullName"
                            required
                            defaultValue={member.fullName}
                            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                            Username
                          </label>
                          <input
                            name="username"
                            required
                            defaultValue={member.username}
                            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                            Email
                          </label>
                          <input
                            name="email"
                            type="email"
                            defaultValue={member.email}
                            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                            Reset Password (Opsional)
                          </label>
                          <input
                            name="newPassword"
                            type="password"
                            placeholder="Kosongkan jika tetap"
                            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                            Role Sistem
                          </label>
                          <select
                            name="role"
                            defaultValue={member.role}
                            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                          >
                            <option value="backend_dev">Backend Dev</option>
                            <option value="frontend_admin">
                              Frontend + Admin
                            </option>
                            <option value="marketing_support">
                              Marketing + Support
                            </option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                            Label Jabatan
                          </label>
                          <input
                            name="roleLabel"
                            defaultValue={member.roleLabel}
                            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                          Tanggung Jawab (1 baris per poin)
                        </label>
                        <textarea
                          name="responsibilities"
                          rows={2}
                          defaultValue={member.responsibilities.join("\n")}
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                        />
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <select
                          name="isActive"
                          defaultValue={String(member.isActive)}
                          className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px]"
                        >
                          <option value="true">Status: Aktif</option>
                          <option value="false">Status: Nonaktif</option>
                        </select>
                        <button
                          type="submit"
                          className="rounded-lg bg-[#0b4fb8] hover:bg-[#072d6b] text-white font-bold px-3 py-1.5 cursor-pointer"
                        >
                          Simpan
                        </button>
                      </div>
                    </form>

                    {canManageTeam && !isCurrent && (
                      <form
                        action={deleteTeamMemberAction}
                        className="px-3 pb-3 flex justify-end"
                      >
                        <input
                          type="hidden"
                          name="memberId"
                          value={member.id}
                        />
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-600 hover:text-red-800 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>Hapus Anggota</span>
                        </button>
                      </form>
                    )}
                  </details>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* RBAC Matrix */}
      <div className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-2">
          <Shield className="h-4 w-4 text-[#0b4fb8]" />
          <h2 className="text-base font-bold text-slate-900">
            Matriks Hak Akses (Role-Based Access Control)
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Hak Akses Modul</th>
                {bundle.team.map((m) => (
                  <th key={m.id} className="px-4 py-3 text-center">
                    {m.fullName} ({ROLE_META[m.role].shortLabel})
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {[
                {
                  key: "viewDashboard" as const,
                  label: "Lihat Main Dashboard & Pipeline Proyek",
                },
                {
                  key: "manageClients" as const,
                  label: "Kelola Profil Klien (/Name) & Asset Ownership Vault",
                },
                {
                  key: "lockBrief" as const,
                  label: "Edit & Lock Ruang Lingkup Proyek (/Brief)",
                },
                {
                  key: "manageInvoicesAndMou" as const,
                  label: "Terbitkan /Invoice (DP 50% & Pelunasan) serta /MoU",
                },
                {
                  key: "verifyPaymentsAndOpex" as const,
                  label:
                    "Verifikasi Pembayaran Lunas & Catat Biaya Pass-Through / OPEX",
                },
                {
                  key: "viewRevenueAndPayroll" as const,
                  label:
                    "Transparansi Revenue Company & Slip Gaji (20% / 80% ÷ 3)",
                },
              ].map((row) => (
                <tr key={row.key} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 font-medium text-slate-800">
                    {row.label}
                  </td>
                  {bundle.team.map((m) => {
                    const allowed = m.permissions[row.key];
                    return (
                      <td key={m.id} className="px-4 py-3 text-center">
                        {allowed ? (
                          <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-emerald-50 text-emerald-700">
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        ) : (
                          <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-slate-100 text-slate-400">
                            <X className="h-3.5 w-3.5" />
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
