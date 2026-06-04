"use client";

import React, { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import PurchaseForm from "../../../../components/forms/PurchaseForm.jsx";
import { getSinglePurchase } from "../../../../services/purchaseApi.js";

export default function EditPurchaseReturnPage() {
  const params = useParams();
  const searchParams = useSearchParams();

  const [purchase, setPurchase] = useState(null);
  const [loading, setLoading] = useState(true);

  const isViewOnly = searchParams.get("mode") === "view";

  useEffect(() => {
    const loadPurchase = async () => {
      try {
        const data = await getSinglePurchase(params.id);
        setPurchase(data);
      } catch (error) {
        console.log(error);
        alert("Failed to load purchase return");
      } finally {
        setLoading(false);
      }
    };

    if (params?.id) {
      loadPurchase();
    }
  }, [params]);

  if (loading) {
    return <div className="p-8 text-sm text-slate-500">Loading purchase return...</div>;
  }

  return (
    <PurchaseForm
      initialData={purchase}
      isViewOnly={isViewOnly}
      transactionType="PURCHASE_RETURN"
    />
  );
}