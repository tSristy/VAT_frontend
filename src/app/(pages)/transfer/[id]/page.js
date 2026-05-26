"use client";

import React, { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import TransferForm from "../../../../components/forms/TransferForm";
import { getSingleTransfer } from "../../../../services/transferApi";

export default function TransferEditClient() {
  const params = useParams();
  const searchParams = useSearchParams(); 
  const id = params?.id;
  const isViewMode = searchParams.get("mode") === "view";
  
  const [transfer, setTransfer] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadTransfer = async () => {
    try {
      const response = await getSingleTransfer(id);
      setTransfer(response.data);
    } catch (error) {
      console.log(error);
      alert("Failed to load transfer");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) loadTransfer();
  }, [id]);

  if (loading) return <div className="p-8 text-sm text-slate-500">Loading transfer...</div>;

  return <TransferForm initialData={transfer} isViewOnly={isViewMode} />;
}