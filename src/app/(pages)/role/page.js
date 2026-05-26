"use client";

import React, { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DataTable } from "../../../components/ui/DataTable";
import { deleteRole, fetchRoles } from "../../../services/roleApi";

export default function RoleListPage() {
  const router = useRouter();
  const [roles, setRoles] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [error, setError] = useState("");
  const itemsPerPage = 10;

  const loadRoles = async () => {
    try {
      const data = await fetchRoles();
      setRoles(data);
      setError("");
    } catch (loadError) {
      setError(loadError.message || "Failed to load roles");
    }
  };

  useEffect(() => {
    loadRoles();
  }, []);

  const handleView = (item) => {
    router.push(`/role/${item.id}?mode=view`);
  };

  const handleEdit = (item) => {
    router.push(`/role/${item.id}`);
  };

  const handleDelete = async (item) => {
    if (!confirm(`Are you sure you want to drop record ${item.name}?`)) return;
    try {
      await deleteRole(item.id);
      await loadRoles();
    } catch (deleteError) {
      setError(deleteError.message || "Failed to delete role");
    }
  };

  const columns = [{ header: "Role Name", key: "name" }];

  return (
    <div className="px-8 max-w-7xl mx-auto space-y-6 bg-white">
      <div className="flex items-center justify-between border-b border-slate-100 pt-8 pb-5">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Role Ledger</h1>
          <p className="text-xs text-slate-400 mt-0.5">Track and manage role master records.</p>
        </div>

        <Link
          href="/role/new"
          className="flex items-center gap-2 uppercase bg-accent-blue hover:bg-blue-700 text-white text-xs font-semibold py-2 px-4 rounded-lg shadow-sm transition-all cursor-pointer"
        >
          <Plus size={15} /> Register Role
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
          data={roles}
          currentPage={currentPage}
          totalPages={Math.ceil(roles.length / itemsPerPage) || 1}
          onPageChange={(page) => setCurrentPage(page)}
          totalItems={roles.length}
          itemsPerPage={itemsPerPage}
          onEdit={handleEdit}
          onView={handleView}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
}

