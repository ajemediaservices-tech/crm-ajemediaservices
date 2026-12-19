import { formatIdr } from "@/lib/format";
import type { ProjectFinancialBreakdown } from "@/lib/finance/calculateSplit";

interface DonutSegment {
  label: string;
  value: number;
  color: string;
  bgDot: string;
}

export function RevenueCompositionDonut({
  net80Idr,
  opex20Idr,
  passthroughIdr,
  pendingCashInIdr,
  totalCashInIdr,
}: {
  net80Idr: number;
  opex20Idr: number;
  passthroughIdr: number;
  pendingCashInIdr: number;
  totalCashInIdr: number;
}) {
  const segments: DonutSegment[] = [
    {
      label: "Dana Bersih (80% Gaji Tim)",
      value: Math.max(0, net80Idr),
      color: "#0b4fb8",
      bgDot: "bg-[#0b4fb8]",
    },
    {
      label: "Kas Operasional (20%)",
      value: Math.max(0, opex20Idr),
      color: "#6366f1",
      bgDot: "bg-indigo-500",
    },
    {
      label: "Modal Pass-Through",
      value: Math.max(0, passthroughIdr),
      color: "#f43f5e",
      bgDot: "bg-rose-500",
    },
    {
      label: "DP Tertahan (Belum Lunas)",
      value: Math.max(0, pendingCashInIdr),
      color: "#f59e0b",
      bgDot: "bg-amber-500",
    },
  ];

  const total = segments.reduce((sum, s) => sum + s.value, 0);
  const radius = 56;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;

  return (
    <div className="rounded-2xl bg-white border border-slate-200/90 p-5 shadow-xs flex flex-col justify-between gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Komposisi Arus Kas Masuk
          </h2>
          <p className="text-xs text-slate-500">
            Distribusi total cash-in ke gaji, OPEX, modal, & DP tertahan
          </p>
        </div>
        <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-blue-50 text-[#0b4fb8]">
          Donut Chart
        </span>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-6 py-2">
        <div className="relative h-40 w-40 shrink-0">
          <svg
            viewBox="0 0 144 144"
            className="h-full w-full -rotate-90"
            role="img"
            aria-label="Komposisi arus kas masuk"
          >
            <circle
              cx="72"
              cy="72"
              r={radius}
              fill="none"
              stroke="#f1f5f9"
              strokeWidth="18"
            />
            {total > 0 &&
              segments.map((seg) => {
                if (seg.value <= 0) return null;
                const fraction = seg.value / total;
                const dashLength = fraction * circumference;
                const dashOffset = -cumulativeOffset;
                cumulativeOffset += dashLength;

                return (
                  <circle
                    key={seg.label}
                    cx="72"
                    cy="72"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="18"
                    strokeDasharray={`${dashLength} ${circumference}`}
                    strokeDashoffset={dashOffset}
                    strokeLinecap="butt"
                  />
                );
              })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Cash-In
            </span>
            <span className="text-xs font-extrabold text-slate-900 leading-tight mt-0.5">
              {formatIdr(totalCashInIdr)}
            </span>
          </div>
        </div>

        <div className="flex-1 w-full space-y-2.5">
          {segments.map((seg) => {
            const pct =
              total > 0 ? Math.round((seg.value / total) * 1000) / 10 : 0;
            return (
              <div
                key={seg.label}
                className="flex items-center justify-between gap-2 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${seg.bgDot}`} />
                  <span className="text-slate-600 truncate">{seg.label}</span>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-bold text-slate-900">
                    {formatIdr(seg.value)}
                  </span>
                  <span className="text-[11px] text-slate-400 ml-1.5">
                    ({pct}%)
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function ProjectCashflowBarChart({
  breakdowns,
}: {
  breakdowns: ProjectFinancialBreakdown[];
}) {
  const items = breakdowns.slice(0, 5);
  const maxVal = Math.max(
    1,
    ...items.map((b) => Math.max(b.totalContractIdr, b.totalCashInIdr))
  );

  return (
    <div className="rounded-2xl bg-white border border-slate-200/90 p-5 shadow-xs flex flex-col justify-between gap-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Perbandingan Kontrak vs Cash-In
          </h2>
          <p className="text-xs text-slate-500">
            Progres pelunasan per proyek aktif
          </p>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-semibold">
          <span className="inline-flex items-center gap-1.5 text-slate-500">
            <span className="h-2.5 w-2.5 rounded-sm bg-slate-200" />
            Kontrak
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#0b4fb8]">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#0b4fb8]" />
            Cash-In
          </span>
        </div>
      </div>

      <div className="space-y-3.5 py-1">
        {items.map((row) => {
          const contractPct = Math.round((row.totalContractIdr / maxVal) * 100);
          const cashInPct = Math.round((row.totalCashInIdr / maxVal) * 100);
          return (
            <div key={row.projectId} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-slate-800 truncate">
                  {row.projectTitle}
                </span>
                <span className="text-[11px] font-semibold text-slate-600 shrink-0">
                  {formatIdr(row.totalCashInIdr)}{" "}
                  <span className="text-slate-400">
                    / {formatIdr(row.totalContractIdr)}
                  </span>
                </span>
              </div>
              <div className="relative h-5 w-full rounded-lg bg-slate-50 overflow-hidden border border-slate-100">
                {/* Contract reference bar */}
                <div
                  className="absolute inset-y-0 left-0 rounded-lg bg-slate-200/80 transition-all"
                  style={{ width: `${Math.max(4, contractPct)}%` }}
                />
                {/* Actual cash-in bar */}
                <div
                  className={`absolute inset-y-0 left-0 rounded-lg transition-all ${
                    row.isFullyPaid
                      ? "bg-gradient-to-r from-[#072d6b] to-[#0b4fb8]"
                      : "bg-gradient-to-r from-amber-400 to-amber-500"
                  }`}
                  style={{ width: `${row.totalCashInIdr > 0 ? Math.max(4, cashInPct) : 0}%` }}
                />
              </div>
            </div>
          );
        })}

        {items.length === 0 && (
          <div className="text-xs text-slate-400 py-6 text-center">
            Belum ada proyek untuk divisualisasikan.
          </div>
        )}
      </div>
    </div>
  );
}
