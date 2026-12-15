"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation"; 
import ProductionForm from "../../../../components/forms/ProductionForm";
import { getSingleProduction } from "../../../../services/productionApi";

function ProductionEditClientContent() {
  const params = useParams(); 
  const searchParams = useSearchParams();
  const id = params?.id; 
  const isViewMode = searchParams.get("mode") === "view";

  const [production, setProduction] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadProduction = async () => {
    try {
      const data = await getSingleProduction(id);
      setProduction(data);
    } catch (error) {
      console.log(error);
      alert("Failed to load production run");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) loadProduction();
  }, [id]);

  if (loading) return <div className="p-8 text-sm text-slate-500">Loading production...</div>;

  return <ProductionForm initialData={production} isViewOnly={isViewMode} />;
}

export default function ProductionEditClient() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-500">Loading...</div>}>
      <ProductionEditClientContent />
    </Suspense>
  );
}
