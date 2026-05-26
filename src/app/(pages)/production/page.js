"use client";

import React, { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DataTable } from "../../../components/ui/DataTable";
import { getProductions, deleteProduction } from "../../../services/productionApi";

export default function ProductionListPage() {
  const router = useRouter();

  const [productions, setProductions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const loadProductions = async () => {
    try {
      setLoading(true);
      const response = await getProductions();
      setProductions(response.data || []);
    } catch (error) {
      console.log(error);
      alert("Failed to load production runs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProductions();
  }, []);

  const columns = [
    { header: "Batch No.", key: "productionNo" },
    { header: "Production Date", key: "productionDate" }, // Matched to your DB model
    { header: "Output Qty", key: "totalOutputQty" },      // Matched to your DB model
    { header: "Status", key: "status" },                  // Matched to your DB model
  ];

  const handleView = (item) => {
    router.push(`/production/${item.id}?mode=view`);
  };

  const handleEdit = (item) => {
    router.push(`/production/${item.id}`);
  };

  const handleDelete = async (item) => {
    const confirmDelete = confirm(`Are you sure you want to drop production record ${item.productionNo}?`);
    if (!confirmDelete) return;

    try {
      await deleteProduction(item.id);
      alert("Production record deleted successfully");
      loadProductions();
    } catch (error) {
      console.log(error);
      alert("Delete failed");
    }
  };

  return (
    <div className="px-8 max-w-7xl mx-auto space-y-6 bg-white">
      <div className="flex items-center justify-between border-b border-slate-100 pt-8 pb-5">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Production & Manufacturing</h1>
          <p className="text-xs text-slate-400 mt-0.5">Track production batches, raw material consumption, and manufacturing overhead costs.</p>
        </div>
        <Link 
          href="/production/new" 
          className="flex items-center gap-2 uppercase bg-accent-blue hover:bg-blue-700 text-white text-xs font-semibold py-2 px-4 rounded-lg shadow-sm transition-all cursor-pointer"
        >
          <Plus size={15} /> New Production
        </Link>
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="text-sm text-slate-500 py-8">Loading production records...</div>
        ) : (
          <DataTable
            columns={columns}
            data={productions}
            currentPage={currentPage}
            totalPages={Math.ceil(productions.length / itemsPerPage) || 1}
            onPageChange={(page) => setCurrentPage(page)}
            totalItems={productions.length}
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