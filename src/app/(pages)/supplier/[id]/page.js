"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";
import SupplierForm from "../../../../components/forms/SupplierForm.jsx";
import { fetchSupplierById } from "../../../../services/supplierApi.js";

function EditSupplierPageContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const [supplier, setSupplier] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const isViewOnly = searchParams.get("mode") === "view";

  useEffect(() => {
    const loadSupplier = async () => {
      try {
        setError("");
        const data = await fetchSupplierById(params.id);
        setSupplier(data);
      } catch (loadError) {
        setError(loadError.message || "Failed to load supplier");
      } finally {
        setIsLoading(false);
      }
    };

    if (params?.id) {
      loadSupplier();
    }
  }, [params]);

  if (isLoading) {
    return <div className="p-8 text-sm text-slate-500">Loading supplier...</div>;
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

  return <SupplierForm initialData={supplier} isViewOnly={isViewOnly} />;
}

export default function EditSupplierPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-500">Loading...</div>}>
      <EditSupplierPageContent />
    </Suspense>
  );
}
