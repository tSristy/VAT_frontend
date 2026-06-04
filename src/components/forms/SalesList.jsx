"use client";

import React, { useEffect, useMemo, useState } from "react";
import { FileText, Plus, RotateCcw, Ship, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DataTable } from "../ui/DataTable";
import { deleteSales, getSales } from "../../services/salesApi";

const listMeta = {
  SALES: {
    title: "Sales Ledger",
    description: "Track local sales transactions using the sales model.",
    newPath: "/sales/new",
    basePath: "/sales",
    buttonText: "Create Sales",
    icon: <ShoppingCart size={14} />,
  },
  SALES_RETURN: {
    title: "Sales Return Ledger",
    description: "Track sales return transactions using the same sales model.",
    newPath: "/sales-return/new",
    basePath: "/sales-return",
    buttonText: "Create Sales Return",
    icon: <RotateCcw size={14} />,
  },
  EXPORT_SALES: {
    title: "Export Sales Ledger",
    description: "Track export sales transactions using the same sales model.",
    newPath: "/export-sales/new",
    basePath: "/export-sales",
    buttonText: "Create Export Sales",
    icon: <Ship size={14} />,
  },
};

const transactionTabs = [
  {
    type: "SALES",
    label: "Sales",
    description: "Normal sales",
    icon: <ShoppingCart size={14} />,
  },
  {
    type: "SALES_RETURN",
    label: "Sales Return",
    description: "Return/credit adjustment",
    icon: <RotateCcw size={14} />,
  },
  {
    type: "EXPORT_SALES",
    label: "Export Sales",
    description: "Export sales",
    icon: <Ship size={14} />,
  },
];

export default function SalesList({ defaultTransactionType = "SALES" }) {
  const router = useRouter();

  const [activeTransactionType, setActiveTransactionType] = useState(defaultTransactionType);
  const [currentPage, setCurrentPage] = useState(1);
  const [salesRows, setSalesRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const itemsPerPage = 10;

  const meta = listMeta[activeTransactionType] || listMeta.SALES;

  const loadSales = async () => {
    try {
      setLoading(true);

      const data = await getSales(activeTransactionType);

      setSalesRows(data || []);
    } catch (error) {
      console.log(error);
      alert("Failed to load sales transactions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
    loadSales();
  }, [activeTransactionType]);

  const paginatedSales = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    const end = currentPage * itemsPerPage;

    return salesRows.slice(start, end);
  }, [salesRows, currentPage]);

  const handleView = (item) => {
    router.push(`${meta.basePath}/${item.id}?mode=view`);
  };

  const handleEdit = (item) => {
    router.push(`${meta.basePath}/${item.id}`);
  };

  const handleDelete = async (item) => {
    if (!confirm(`Are you sure you want to delete ${item.documentNo || "this sales"}?`)) return;

    try {
      await deleteSales(item.id);
      alert("Sales transaction deleted successfully");
      await loadSales();
    } catch (error) {
      console.log(error);
      alert("Delete failed");
    }
  };

  const handleCreateReturn = (item) => {
    router.push(`/sales-return/new?referenceId=${item.id}`);
  };

  const columns = [
    {
      header: "Document No",
      key: "documentNo",
      render: (item) => item.documentNo || "N/A",
    },
    {
      header: "Invoice Date",
      key: "invoiceDate",
      render: (item) => item.invoiceDate || "N/A",
    },
    {
      header: "Reference No",
      key: "referenceNo",
      render: (item) => item.referenceNo || "N/A",
    },
    {
      header: "Transaction Type",
      key: "transactionType",
    },
    {
      header: "Adjustment",
      key: "adjustmentType",
      render: (item) => item.adjustmentType || "N/A",
    },
    {
      header: "Net Amount",
      key: "netAmount",
      render: (item) => `৳ ${Number(item.netAmount || 0).toFixed(2)}`,
    },
    {
      header: "Status",
      key: "status",
      render: (item) => item.status || "N/A",
    },
    ...(activeTransactionType === "SALES"
      ? [
          {
            header: "Return",
            key: "returnAction",
            render: (item) => (
              <button
                type="button"
                onClick={() => handleCreateReturn(item)}
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-blue-100 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-all"
                title="Create Sales Return"
              >
                <RotateCcw size={14} />
              </button>
            ),
          },
        ]
      : []),
  ];

  return (
    <div className="px-8 max-w-7xl mx-auto space-y-6 bg-white">
      <div className="flex items-start justify-between border-b border-slate-100 pt-8 pb-5">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            {meta.title}
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            {meta.description}
          </p>
        </div>

        <Link
          href={meta.newPath}
          className="flex items-center gap-2 uppercase bg-accent-blue hover:bg-blue-700 text-white text-xs font-semibold py-2 px-4 rounded-lg shadow-sm transition-all cursor-pointer"
        >
          <Plus size={15} /> {meta.buttonText}
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {transactionTabs.map((tab) => {
          const isActive = activeTransactionType === tab.type;

          return (
            <button
              key={tab.type}
              type="button"
              onClick={() => setActiveTransactionType(tab.type)}
              className={`text-left p-4 rounded-xl border transition-all ${
                isActive
                  ? "bg-accent-blue border-accent-blue text-white shadow-sm"
                  : "bg-slate-50/60 border-slate-100 text-slate-600 hover:bg-slate-100"
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide">
                {tab.icon}
                <span>{tab.label}</span>
              </div>
              <p className={`text-[11px] mt-1 ${isActive ? "text-slate-300" : "text-slate-400"}`}>
                {tab.description}
              </p>
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-2 text-slate-900 font-semibold text-xs tracking-wide uppercase">
        <FileText size={14} className="text-slate-400" />
        <span>{activeTransactionType} Table Data</span>
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="p-8 text-sm text-slate-500">Loading records...</div>
        ) : (
          <DataTable
            columns={columns}
            data={paginatedSales}
            currentPage={currentPage}
            totalPages={Math.ceil(salesRows.length / itemsPerPage) || 1}
            onPageChange={(page) => setCurrentPage(page)}
            totalItems={salesRows.length}
            itemsPerPage={itemsPerPage}
            onEdit={handleEdit}
            onView={handleView}
            onDelete={handleDelete}
          />
        )}
      </div>
    </div>
  );
}