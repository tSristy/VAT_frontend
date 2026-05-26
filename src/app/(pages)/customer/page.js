"use client";

import React, { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DataTable } from "../../../components/ui/DataTable";
import { deleteCustomer, fetchCustomers } from "../../../services/customerApi";

export default function CustomerListPage() {
  const router = useRouter();

  // 1. Pagination State Management
  const [customers, setCustomers] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [error, setError] = useState("");
  const itemsPerPage = 10;

  // 2. Load Customer Master Records
  const loadCustomers = async () => {
    try {
      const data = await fetchCustomers();
      setCustomers(data);
      setError("");
    } catch (loadError) {
      setError(loadError.message || "Failed to load customers");
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  // 3. Connect action callback functions directly to your custom App Router paths
  const handleView = (item) => {
    router.push(`/customer/${item.id}?mode=view`);
  };

  const handleEdit = (item) => {
    router.push(`/customer/${item.id}`);
  };

  const handleDelete = async (item) => {
    if (!confirm(`Are you sure you want to drop record ${item.name}?`)) return;

    try {
      await deleteCustomer(item.id);
      await loadCustomers();
    } catch (deleteError) {
      setError(deleteError.message || "Failed to delete customer");
    }
  };

  // 4. Table Column Map
  const columns = [
    {
      header: "Customer Name",
      key: "name",
    },
    {
      header: "Phone Number",
      key: "phone",
    },
    {
      header: "BIN Number",
      key: "binNumber",
    },
    { header: "Address", key: "address" },
  ];

  return (
    <div className="px-8 max-w-7xl mx-auto space-y-6 bg-white">

      {/* TOP HEADER CONTROL SUB-BAR */}
      <div className="flex items-center justify-between border-b border-slate-100 pt-8 pb-5">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Customer Ledger</h1>
          <p className="text-xs text-slate-400 mt-0.5">Track and manage customer master records.</p>
        </div>

        <Link
          href="/customer/new"
          className="flex items-center gap-2 uppercase bg-accent-blue hover:bg-blue-700 text-white text-xs font-semibold py-2 px-4 rounded-lg shadow-sm transition-all cursor-pointer"
        >
          <Plus size={15} /> Register Customer
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-xs p-3 rounded-lg">
          {error}
        </div>
      )}

      {/* RENDER DATA TABLE COMPONENT SHEET */}
      <div className="space-y-3">
        <DataTable
          columns={columns}
          data={customers}
          currentPage={currentPage}
          totalPages={Math.ceil(customers.length / itemsPerPage) || 1}
          onPageChange={(page) => setCurrentPage(page)}
          totalItems={customers.length}
          itemsPerPage={itemsPerPage}
          onEdit={handleEdit}
          onView={handleView}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
}

