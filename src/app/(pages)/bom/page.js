"use client";

import React, { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DataTable } from "../../../components/ui/DataTable";
import { getBoms, deleteBom } from "../../../services/bomApi";

export default function BomListPage() {
  const router = useRouter();
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  
  const [boms, setBoms] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadBoms = async () => {
    try {
      setLoading(true);
      const response = await getBoms();
      setBoms(response.data || []);
    } catch (error) {
      console.log(error);
      alert("Failed to load BOMs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBoms();
  }, []);

  const columns = [
    { header: "BOM Code", key: "bomCode" },
    { header: "Version", key: "versionNo" },
    { header: "Batch Size", key: "batchQty" },
    { header: "Effective Date", key: "effectiveDate" },
    { header: "Status", key: "status" },
  ];

  const handleView = (item) => router.push(`/bom/${item.id}?mode=view`);
  const handleEdit = (item) => router.push(`/bom/${item.id}`);
  const handleDelete = async (item) => {
    if (confirm(`Are you sure you want to drop BOM record ${item.bomCode}?`)) {
      try {
        await deleteBom(item.id);
        alert("BOM deleted successfully");
        loadBoms();
      } catch (error) {
        console.log(error);
        alert("Delete failed");
      }
    }
  };

  return (
    <div className="px-8 max-w-7xl mx-auto space-y-6 bg-white">
      <div className="flex items-center justify-between border-b border-slate-100 pt-8 pb-5">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Bill of Materials (BOM)</h1>
          <p className="text-xs text-slate-400 mt-0.5">Manage manufacturing recipes, ingredient versions, and production batches.</p>
        </div>
        <Link 
          href="/bom/new" 
          className="flex items-center gap-2 uppercase bg-accent-blue hover:bg-blue-700 text-white text-xs font-semibold py-2 px-4 rounded-lg shadow-sm transition-all cursor-pointer"
        >
          <Plus size={15} /> Create Bom
        </Link>
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="p-8 text-sm text-slate-500">Loading records...</div>
        ) : (
          <DataTable
            columns={columns}
            data={boms}
            currentPage={currentPage}
            totalPages={Math.ceil(boms.length / itemsPerPage) || 1}
            onPageChange={(page) => setCurrentPage(page)}
            totalItems={boms.length}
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