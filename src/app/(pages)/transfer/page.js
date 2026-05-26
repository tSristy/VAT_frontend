"use client";

import React, { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DataTable } from "../../../components/ui/DataTable";
import { getTransfers, deleteTransfer } from "../../../services/transferApi";

export default function TransferListPage() {
  const router = useRouter();
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  
  const [transfers, setTransfers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadTransfers = async () => {
    try {
      setLoading(true);
      const response = await getTransfers();
      setTransfers(response.data || []);
    } catch (error) {
      console.log(error);
      alert("Failed to load transfers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTransfers();
  }, []);

  const columns = [
    { header: "Transfer No", key: "transferNo" },
    { header: "Date", key: "transferDate" },
    { header: "Vehicle", key: "vehicleNo" },
    { header: "Driver", key: "driverName" },
    { header: "Status", key: "status" },
  ];

  const handleView = (item) => router.push(`/transfer/${item.id}?mode=view`);
  const handleEdit = (item) => router.push(`/transfer/${item.id}`);
  const handleDelete = async (item) => {
    if (confirm(`Are you sure you want to void transfer record ${item.transferNo}?`)) {
      try {
        await deleteTransfer(item.id);
        alert("Transfer deleted successfully");
        loadTransfers();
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
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Transfer Ledger</h1>
          <p className="text-xs text-slate-400 mt-0.5">Track inter-branch inventory logistics, transit vehicles, and moved assets.</p>
        </div>
        <Link 
          href="/transfer/new" 
          className="flex items-center gap-2 uppercase bg-accent-blue hover:bg-blue-700 text-white text-xs font-semibold py-2 px-4 rounded-lg shadow-sm transition-all cursor-pointer"
        >
          <Plus size={15} /> Create Transfer
        </Link>
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="p-8 text-sm text-slate-500">Loading records...</div>
        ) : (
          <DataTable
            columns={columns}
            data={transfers}
            currentPage={currentPage}
            totalPages={Math.ceil(transfers.length / itemsPerPage) || 1}
            onPageChange={(page) => setCurrentPage(page)}
            totalItems={transfers.length}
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