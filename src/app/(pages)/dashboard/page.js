"use client";

import React, { useState } from "react";
import { KanbanSquare, BarChart3, TrendingUp, DollarSign } from "lucide-react";
// Change from @/ to relative paths to fix Turbopack module resolution
import { DataTable } from "../../../components/ui/DataTable";
import { Badge } from "../../../components/ui/Badge";

export default function DashboardPage() {
  const [currentPage, setCurrentPage] = useState(1);

  const mockLogs = [
    { id: "TXN-101", desc: "VAT Input Tax Assessment Correction", type: "Automated", status: "Active" },
    { id: "TXN-102", desc: "Custom Tariff Verification Sync Loop", type: "Manual Overwrite", status: "Suspended" },
  ];

  const columns = [
    { 
      header: "Process ID", 
      key: "id", 
      render: (item) => <span className="font-mono font-bold text-slate-900">{item.id}</span> 
    },
    { header: "Operational Description", key: "desc" },
    { header: "Tracking Classification", key: "type" },
    { 
      header: "Status Flags", 
      key: "status", 
      render: (item) => <Badge variant={item.status === "Active" ? "success" : "neutral"}>{item.status}</Badge> 
    }
  ];

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-xl font-extrabold tracking-tight text-slate-900">Executive Analytics Control</h1>
        <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-1">Real-time VAT Ledger Streams</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Total Net Collections</span>
            <DollarSign size={16} className="text-blue-600" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight mt-4">৳ 24,910,400</h2>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Ledger Sub-clusters</span>
            <TrendingUp size={16} className="text-emerald-500" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight mt-4">12 Active Nodes</h2>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">Recent Ledger Handshakes</h3>
        <DataTable
          columns={columns}
          data={mockLogs}
          currentPage={currentPage}
          totalPages={1}
          onPageChange={setCurrentPage}
          totalItems={2}
          itemsPerPage={5}
        />
      </div>
    </div>
  );
}