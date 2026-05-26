"use client";

import React, { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import BomForm from "../../../../components/forms/BomForm";
import { getSingleBom } from "../../../../services/bomApi";

export default function BomEditClient() {
  const params = useParams();
  const searchParams = useSearchParams(); 
  const id = params?.id;
  const isViewMode = searchParams.get("mode") === "view";
  
  const [bom, setBom] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadBom = async () => {
    try {
      const response = await getSingleBom(id);
      setBom(response.data);
    } catch (error) {
      console.log(error);
      alert("Failed to load BOM");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) loadBom();
  }, [id]);

  if (loading) return <div className="p-8 text-sm text-slate-500">Loading recipe...</div>;

  return <BomForm initialData={bom} isViewOnly={isViewMode} />;
}