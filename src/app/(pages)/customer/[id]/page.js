"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";
import CustomerForm from "../../../../components/forms/CustomerForm.jsx";
import { fetchCustomerById } from "../../../../services/customerApi.js";

function EditCustomerPageContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const [customer, setCustomer] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const isViewOnly = searchParams.get("mode") === "view";

  useEffect(() => {
    const loadCustomer = async () => {
      try {
        setError("");
        const data = await fetchCustomerById(params.id);
        setCustomer(data);
      } catch (loadError) {
        setError(loadError.message || "Failed to load customer");
      } finally {
        setIsLoading(false);
      }
    };

    if (params?.id) {
      loadCustomer();
    }
  }, [params]);

  if (isLoading) {
    return <div className="p-8 text-sm text-slate-500">Loading customer...</div>;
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

  return <CustomerForm initialData={customer} isViewOnly={isViewOnly} />;
}

export default function EditCustomerPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-500">Loading...</div>}>
      <EditCustomerPageContent />
    </Suspense>
  );
}
