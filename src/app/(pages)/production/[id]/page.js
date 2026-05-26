"use client";

import React, { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation"; 
import ProductionForm from "../../../../components/forms/ProductionForm";
import { getSingleProduction } from "../../../../services/productionApi";

export default function ProductionEditClient() {
  const params = useParams(); 
  const searchParams = useSearchParams();
  const id = params?.id; 
  const isViewMode = searchParams.get("mode") === "view";

  const [production, setProduction] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadProduction = async () => {
    try {
      const response = await getSingleProduction(id);
      setProduction(response.data);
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