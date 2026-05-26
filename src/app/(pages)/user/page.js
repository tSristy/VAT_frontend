"use client";

import React, { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DataTable } from "../../../components/ui/DataTable";
import { deleteUser, fetchUsers } from "../../../services/userApi";

export default function UserListPage() {
  const router = useRouter();

  // 1. Pagination State Management
  const [users, setUsers] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [error, setError] = useState("");
  const itemsPerPage = 10;

  // 2. Load User Master Records
  const loadUsers = async () => {
    try {
      const data = await fetchUsers();
      setUsers(data);
      setError("");
    } catch (loadError) {
      setError(loadError.message || "Failed to load users");
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  // 3. Connect action callback functions directly to your custom App Router paths
  const handleView = (item) => {
    router.push(`/user/${item.id}?mode=view`);
  };

  const handleEdit = (item) => {
    router.push(`/user/${item.id}`);
  };

  const handleDelete = async (item) => {
    if (!confirm(`Are you sure you want to drop record ${item.name}?`)) return;

    try {
      await deleteUser(item.id);
      await loadUsers();
    } catch (deleteError) {
      setError(deleteError.message || "Failed to delete user");
    }
  };

  // 4. Table Column Map
  const columns = [
    {
      header: "User Name",
      key: "name",
    },
    {
      header: "Email Address",
      key: "email",
    },
    {
      header: "Role",
      key: "role",
      render: (item) => item.Role?.name || "N/A",
    },
    {
      header: "Branch",
      key: "branch",
      render: (item) => item.Branch?.name || "N/A",
    },
  ];

  return (
    <div className="px-8 max-w-7xl mx-auto space-y-6 bg-white">

      {/* TOP HEADER CONTROL SUB-BAR */}
      <div className="flex items-center justify-between border-b border-slate-100 pt-8 pb-5">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">User Ledger</h1>
          <p className="text-xs text-slate-400 mt-0.5">Track and manage system user master records.</p>
        </div>

        <Link
          href="/user/new"
          className="flex items-center gap-2 uppercase bg-accent-blue hover:bg-blue-700 text-white text-xs font-semibold py-2 px-4 rounded-lg shadow-sm transition-all cursor-pointer"
        >
          <Plus size={15} /> Register User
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
          data={users}
          currentPage={currentPage}
          totalPages={Math.ceil(users.length / itemsPerPage) || 1}
          onPageChange={(page) => setCurrentPage(page)}
          totalItems={users.length}
          itemsPerPage={itemsPerPage}
          onEdit={handleEdit}
          onView={handleView}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
}

