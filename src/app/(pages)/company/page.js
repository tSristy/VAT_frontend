"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { DataTable } from "../../../components/ui/DataTable";
import { deleteCompany, fetchCompanies } from "../../../services/companyApi";

export default function CompanyListPage() {
  const router = useRouter();

  // 1. Pagination State Management
  const [companies, setCompanies] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [error, setError] = useState("");
  const itemsPerPage = 10;

  // 2. Load Company Master Records
  const loadCompanies = async () => {
    try {
      const data = await fetchCompanies();
      setCompanies(data);
      setError("");
    } catch (loadError) {
      setError(loadError.message || "Failed to load companies");
    }
  };

  useEffect(() => {
    loadCompanies();
  }, []);

  // 3. Connect action callback functions directly to your custom App Router paths
  const handleView = (item) => {
    router.push(`/company/${item.id}?mode=view`);
  };

  const handleEdit = (item) => {
    router.push(`/company/${item.id}`);
  };

  const handleDelete = async (item) => {
    if (!confirm(`Delete company ${item.name}?`)) return;

    try {
      await deleteCompany(item.id);
      await loadCompanies();
    } catch (deleteError) {
      setError(deleteError.message || "Failed to delete company");
    }
  };

  // 4. Table Column Map
  const columns = [
    {
      header: "Company Name",
      key: "name",
    },
    {
      header: "Owner Name",
      key: "ownerName",
    },
    {
      header: "TIN Number",
      key: "tinNo",
    },
    { header: "Business Type", key: "businessType" },
    { header: "Contact Phone", key: "phone" },
  ];

  const totalPages = Math.max(1, Math.ceil(companies.length / itemsPerPage));

  return (
    <div className="px-8 max-w-7xl mx-auto space-y-6 bg-white">

      {/* TOP HEADER CONTROL SUB-BAR */}
      <div className="flex items-center justify-between border-b border-slate-100 pt-8 pb-5">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Company Ledger</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Register, review, and maintain business entity master profiles.
          </p>
        </div>

        <Link
          href="/company/new"
          className="flex items-center gap-2 uppercase bg-accent-blue hover:bg-blue-700 text-white text-xs font-semibold py-2 px-4 rounded-lg shadow-sm transition-all cursor-pointer"
        >
          <Plus size={15} /> Register Company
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
          data={companies}
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={(page) => setCurrentPage(page)}
          totalItems={companies.length}
          itemsPerPage={itemsPerPage}
          onView={handleView}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
}
