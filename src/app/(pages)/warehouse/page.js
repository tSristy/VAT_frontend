"use client";

import React, { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DataTable } from "../../../components/ui/DataTable";
import { deleteWarehouse, fetchWarehouses } from "../../../services/warehouseApi";
import { fetchCompanies } from "../../../services/companyApi";
import { fetchBranches } from "../../../services/branchApi";

export default function WarehouseListPage() {
  const router = useRouter();

  const [warehouses, setWarehouses] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [error, setError] = useState("");
  const [companyMap, setCompanyMap] = useState({});
  const [branchMap, setBranchMap] = useState({});
  const itemsPerPage = 10;

  const loadWarehouses = async () => {
    try {
      const [warehouseRows, companyRows, branchRows] = await Promise.all([
        fetchWarehouses(),
        fetchCompanies(),
        fetchBranches(),
      ]);

      const mappedCompanies = {};
      companyRows.forEach((company) => {
        mappedCompanies[company.id] = company.name;
      });

      const mappedBranches = {};
      branchRows.forEach((branch) => {
        mappedBranches[branch.id] = branch.name;
      });

      setWarehouses(warehouseRows || []);
      setCompanyMap(mappedCompanies);
      setBranchMap(mappedBranches);
      setError("");
    } catch (loadError) {
      setError(loadError.message || "Failed to load warehouses");
    }
  };

  useEffect(() => {
    loadWarehouses();
  }, []);

  const handleView = (item) => {
    router.push(`/warehouse/${item.id}?mode=view`);
  };

  const handleEdit = (item) => {
    router.push(`/warehouse/${item.id}`);
  };

  const handleDelete = async (item) => {
    if (!confirm(`Are you sure you want to delete warehouse ${item.warehouseName}?`)) return;

    try {
      await deleteWarehouse(item.id);
      await loadWarehouses();
    } catch (deleteError) {
      setError(deleteError.message || "Failed to delete warehouse");
    }
  };

  const columns = [
    {
      header: "Warehouse Code",
      key: "warehouseCode",
      render: (item) => item.warehouseCode || "N/A",
    },
    {
      header: "Warehouse Name",
      key: "warehouseName",
    },
    {
      header: "Company",
      key: "companyName",
      render: (item) => companyMap[item.companyId] || "N/A",
    },
    {
      header: "Branch",
      key: "branchName",
      render: (item) => branchMap[item.branchId] || "N/A",
    },
    {
      header: "Type",
      key: "warehouseType",
      render: (item) => item.warehouseType || "N/A",
    },
    {
      header: "Status",
      key: "isActive",
      render: (item) => (item.isActive ? "Active" : "Inactive"),
    },
  ];

  return (
    <div className="px-8 max-w-7xl mx-auto space-y-6 bg-white">
      <div className="flex items-center justify-between border-b border-slate-100 pt-8 pb-5">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Warehouse List
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Track and manage warehouse master setup records.
          </p>
        </div>

        <Link
          href="/warehouse/new"
          className="flex items-center gap-2 uppercase bg-accent-blue hover:bg-blue-700 text-white text-xs font-semibold py-2 px-4 rounded-lg shadow-sm transition-all cursor-pointer"
        >
          <Plus size={15} /> Create Warehouse
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-xs p-3 rounded-lg">
          {error}
        </div>
      )}

      <div className="space-y-3">
        <DataTable
          columns={columns}
          data={warehouses}
          currentPage={currentPage}
          totalPages={Math.ceil(warehouses.length / itemsPerPage) || 1}
          onPageChange={(page) => setCurrentPage(page)}
          totalItems={warehouses.length}
          itemsPerPage={itemsPerPage}
          onEdit={handleEdit}
          onView={handleView}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
}