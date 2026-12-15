"use client";

import React, { useEffect, useMemo, useState } from "react";
import { TrendingUp, DollarSign } from "lucide-react";
import { DataTable } from "../../../components/ui/DataTable";
import { Badge } from "../../../components/ui/Badge";
import { ui } from "../../../styles/design";
import { getSales } from "../../../services/salesApi";
import { getPurchases } from "../../../services/purchaseApi";

const ROWS_PER_PAGE = 5;

export default function DashboardPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const [sales, setSales] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [salesData, purchaseData] = await Promise.all([
          getSales(),
          getPurchases(),
        ]);
        setSales(salesData || []);
        setPurchases(purchaseData || []);
      } catch (err) {
        console.log(err);
        setError("Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // Total amount received from sales (the "Net Collections" figure).
  const totalCollections = useMemo(
    () => sales.reduce((sum, s) => sum + Number(s.receivedAmount || 0), 0),
    [sales]
  );

  // Recent sales and purchases combined, newest first.
  const recentRows = useMemo(() => {
    const rows = [
      ...sales.map((s) => ({
        id: s.id,
        docNo: s.documentNo,
        type: "Sales",
        date: s.invoiceDate,
        amount: Number(s.netAmount || 0),
        status: s.status || "DRAFT",
      })),
      ...purchases.map((p) => ({
        id: p.id,
        docNo: p.documentNo,
        type: "Purchase",
        date: p.invoiceDate,
        amount: Number(p.netAmount || 0),
        status: p.status || "DRAFT",
      })),
    ];
    return rows.sort((a, b) => String(b.date).localeCompare(String(a.date)));
  }, [sales, purchases]);

  const totalPages = Math.max(1, Math.ceil(recentRows.length / ROWS_PER_PAGE));
  const pageRows = recentRows.slice(
    (currentPage - 1) * ROWS_PER_PAGE,
    currentPage * ROWS_PER_PAGE
  );

  const columns = [
    {
      header: "Document No",
      key: "docNo",
      render: (item) => (
        <span className="font-mono font-bold text-slate-900">{item.docNo}</span>
      ),
    },
    { header: "Type", key: "type" },
    { header: "Invoice Date", key: "date" },
    {
      header: "Net Amount",
      key: "amount",
      render: (item) => `৳ ${item.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
    },
    {
      header: "Status",
      key: "status",
      render: (item) => <Badge variant="neutral">{item.status}</Badge>,
    },
  ];

  return (
    <div className={`${ui.page} p-8 space-y-8`}>
      <div>
        <h1 className={ui.pageTitle}>
          Executive Analytics Control
        </h1>
        <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-1">
          Real-time VAT Ledger Streams
        </p>
      </div>

      {error && <div className="text-sm text-red-600">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Total Net Collections
            </span>
            <DollarSign size={16} className="text-blue-600" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight mt-4">
            {loading ? "..." : `৳ ${totalCollections.toLocaleString("en-US", { minimumFractionDigits: 2 })}`}
          </h2>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Transactions
            </span>
            <TrendingUp size={16} className="text-emerald-500" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight mt-4">
            {loading ? "..." : `${sales.length} Sales · ${purchases.length} Purchases`}
          </h2>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className={ui.sectionTitle}>
          Recent Transactions
        </h3>
        <DataTable
          columns={columns}
          data={pageRows}
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          totalItems={recentRows.length}
          itemsPerPage={ROWS_PER_PAGE}
        />
      </div>
    </div>
  );
}
