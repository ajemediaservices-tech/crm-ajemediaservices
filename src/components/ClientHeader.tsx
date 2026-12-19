import Link from "next/link";
import {
  FileText,
  FolderOpen,
  MessageCircle,
  Receipt,
  Scale,
  ArrowLeft,
} from "lucide-react";
import { buildWhatsappLink } from "@/lib/format";
import type { Client, Project } from "@/types/crm";

interface ClientHeaderProps {
  client: Client;
  project: Project | null;
  activeTab: "name" | "brief" | "invoice" | "mou";
}

export function ClientHeader({ client, project, activeTab }: ClientHeaderProps) {
  const tabs = [
    { key: "name" as const, label: "/Name", icon: FolderOpen },
    { key: "brief" as const, label: "/Brief", icon: FileText },
    { key: "invoice" as const, label: "/Invoice", icon: Receipt },
    { key: "mou" as const, label: "/MoU", icon: Scale },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="space-y-1">
          <Link
            href="/clients"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#0b4fb8]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kembali ke Client Management</span>
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {client.name}
            </h1>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-[#0b4fb8] border border-blue-200">
              {client.segment}
            </span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
              {client.currency}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            PIC: <strong className="text-slate-700">{client.picName}</strong> ·{" "}
            {client.city || "Remote"}
            {project ? ` · Proyek: ${project.title}` : ""}
          </p>
        </div>

        {client.whatsapp && (
          <a
            href={buildWhatsappLink(
              client.whatsapp,
              `Halo Kak ${client.picName}, kami dari tim ajemedia services ingin update terkait proyek ${project?.title ?? client.name}.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2.5 transition self-start"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Chat WhatsApp PIC</span>
          </a>
        )}
      </div>

      {/* 4 Sub-Route Tabs (/Name, /Brief, /Invoice, /MoU) */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <Link
              key={tab.key}
              href={`/clients/${client.slug}/${tab.key}`}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
                isActive
                  ? "bg-[#0b4fb8] text-white shadow-xs"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
