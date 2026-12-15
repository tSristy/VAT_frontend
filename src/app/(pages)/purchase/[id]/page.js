"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";
import PurchaseForm from "../../../../components/forms/PurchaseForm.jsx";
import { getSinglePurchase } from "../../../../services/purchaseApi.js";

function EditPurchasePageContent() {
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
        alert("Failed to load purchase");
      } finally {
        setLoading(false);
      }
    };

    if (params?.id) {
      loadPurchase();
    }
  }, [params]);

  if (loading) {
    return <div className="p-8 text-sm text-slate-500">Loading purchase...</div>;
  }

  return (
    <PurchaseForm
      initialData={purchase}
      isViewOnly={isViewOnly}
      transactionType="PURCHASE"
    />
  );
}

export default function EditPurchasePage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-500">Loading...</div>}>
      <EditPurchasePageContent />
    </Suspense>
  );
}
