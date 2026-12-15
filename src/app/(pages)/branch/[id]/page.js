"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";
import BranchForm from "../../../../components/forms/BranchForm.jsx";
import { fetchBranchById } from "../../../../services/branchApi.js";

function EditBranchPageContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const [branch, setBranch] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const isViewOnly = searchParams.get("mode") === "view";

  useEffect(() => {
    const loadBranch = async () => {
      try {
        setError("");
        const data = await fetchBranchById(params.id);
        setBranch(data);
      } catch (loadError) {
        setError(loadError.message || "Failed to load branch");
      } finally {
        setIsLoading(false);
      }
    };

    if (params?.id) {
      loadBranch();
    }
  }, [params]);

  if (isLoading) {
    return <div className="p-8 text-sm text-slate-500">Loading branch...</div>;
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

  return <BranchForm initialData={branch} isViewOnly={isViewOnly} />;
}

export default function EditBranchPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-500">Loading...</div>}>
      <EditBranchPageContent />
    </Suspense>
  );
}
