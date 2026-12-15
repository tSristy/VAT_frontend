"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";
import RoleForm from "../../../../components/forms/RoleForm.jsx";
import { fetchRoleById } from "../../../../services/roleApi.js";

function EditRolePageContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const [role, setRole] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const isViewOnly = searchParams.get("mode") === "view";

  useEffect(() => {
    const loadRole = async () => {
      try {
        setError("");
        const data = await fetchRoleById(params.id);
        setRole(data);
      } catch (loadError) {
        setError(loadError.message || "Failed to load role");
      } finally {
        setIsLoading(false);
      }
    };

    if (params?.id) {
      loadRole();
    }
  }, [params]);

  if (isLoading) {
    return <div className="p-8 text-sm text-slate-500">Loading role...</div>;
  }

  if (error) {
    return (
      <div className="p-8">
        <div className="bg-red-50 border border-red-200 text-red-600 text-xs p-3 rounded-lg">
          {error}
        </div>
      </div>
    );
  }

  return <RoleForm initialData={role} isViewOnly={isViewOnly} />;
}

export default function EditRolePage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-500">Loading...</div>}>
      <EditRolePageContent />
    </Suspense>
  );
}
