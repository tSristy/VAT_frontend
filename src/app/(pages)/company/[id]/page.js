"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";
import CompanyForm from "../../../../components/forms/CompanyForm.jsx";
import { fetchCompanyById } from "../../../../services/companyApi.js";

function EditCompanyPageContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const [company, setCompany] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const isViewOnly = searchParams.get("mode") === "view";

  useEffect(() => {
    const loadCompany = async () => {
      try {
        setError("");
        const data = await fetchCompanyById(params.id);
        setCompany(data);
      } catch (loadError) {
        setError(loadError.message || "Failed to load company");
      } finally {
        setIsLoading(false);
      }
    };

    if (params?.id) {
      loadCompany();
    }
  }, [params]);

  if (isLoading) {
    return <div className="p-8 text-sm text-slate-500">Loading company...</div>;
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

  return <CompanyForm initialData={company} isViewOnly={isViewOnly} />;
}

export default function EditCompanyPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-500">Loading...</div>}>
      <EditCompanyPageContent />
    </Suspense>
  );
}
