"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";
import SalesForm from "../../../../components/forms/SalesForm.jsx";
import { getSingleSales } from "../../../../services/salesApi.js";

function EditSalesPageContent() {
  const params = useParams();
  const searchParams = useSearchParams();

  const [sales, setSales] = useState(null);
  const [loading, setLoading] = useState(true);

  const isViewOnly = searchParams.get("mode") === "view";

  useEffect(() => {
    const loadSales = async () => {
      try {
        const data = await getSingleSales(params.id);
        setSales(data);
      } catch (error) {
        console.log(error);
        alert("Failed to load sales");
      } finally {
        setLoading(false);
      }
    };

    if (params?.id) {
      loadSales();
    }
  }, [params]);

  if (loading) {
    return <div className="p-8 text-sm text-slate-500">Loading sales...</div>;
  }

  return (
    <SalesForm
      initialData={sales}
      isViewOnly={isViewOnly}
      transactionType="SALES"
    />
  );
}

export default function EditSalesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-500">Loading...</div>}>
      <EditSalesPageContent />
    </Suspense>
  );
}
