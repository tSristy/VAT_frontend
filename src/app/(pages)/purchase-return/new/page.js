"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import PurchaseForm from "../../../../components/forms/PurchaseForm.jsx";
import { getSinglePurchase } from "../../../../services/purchaseApi.js";

function CreatePurchaseReturnContent() {
  const searchParams = useSearchParams();
  const referenceId = searchParams.get("referenceId");

  const [initialData, setInitialData] = useState(null);
  const [loading, setLoading] = useState(Boolean(referenceId));

  useEffect(() => {
    const loadReferencePurchase = async () => {
      if (!referenceId) return;

      try {
        const originalPurchase = await getSinglePurchase(referenceId);

        const copiedData = {
          transactionType: "PURCHASE_RETURN",
          adjustmentType: "QTY_AND_VALUE",
          documentNo: "",
          referenceId: originalPurchase.id,
          referenceNo: originalPurchase.documentNo,

          companyId: originalPurchase.companyId || "",
          branchId: originalPurchase.branchId || "",
          supplierId: originalPurchase.supplierId || "",
          supplierBin: originalPurchase.supplierBin || "",
          supplierTin: originalPurchase.supplierTin || "",
          supplierNid: originalPurchase.supplierNid || "",

          challanNo: originalPurchase.challanNo || "",
          lcNo: originalPurchase.lcNo || "",
          country: originalPurchase.country || "",
          currency: originalPurchase.currency || "BDT",
          exchangeRate: originalPurchase.exchangeRate || 1,

          invoiceDate: "",
          dueDate: "",
          paidAmount: 0,
          status: "DRAFT",
          remarks: `Purchase return against ${originalPurchase.documentNo || ""}`,

          items: (originalPurchase.items || []).map((item) => ({
            warehouseId: item.warehouseId || "",
            productId: item.productId || "",
            lineType: item.lineType || "ITEM",
            description: item.description || "",
            hsCode: item.hsCode || "",
            batchNo: item.batchNo || "",
            serialNo: item.serialNo || "",
            expiryDate: item.expiryDate || "",
            uom: item.uom || "",
            qty: item.qty || 0,
            freeQty: item.freeQty || 0,
            rate: item.rate || 0,
            amount: item.amount || 0,
            discountPercent: item.discountPercent || 0,
            discountAmount: item.discountAmount || 0,
            sdRate: item.sdRate || 0,
            sdAmount: item.sdAmount || 0,
            vatRate: item.vatRate || 0,
            vatAmount: item.vatAmount || 0,
            aitAmount: item.aitAmount || 0,
            atAmount: item.atAmount || 0,
            customsDuty: item.customsDuty || 0,
            regulatoryDuty: item.regulatoryDuty || 0,
            supplementaryDuty: item.supplementaryDuty || 0,
            landedCost: item.landedCost || 0,
            lineTotal: item.lineTotal || 0,
            remarks: item.remarks || "",
          })),

          expenses: [],
        };

        setInitialData(copiedData);
      } catch (error) {
        console.log(error);
        alert("Failed to load reference purchase");
      } finally {
        setLoading(false);
      }
    };

    loadReferencePurchase();
  }, [referenceId]);

  if (loading) {
    return (
      <div className="p-8 text-sm text-slate-500">
        Loading reference purchase...
      </div>
    );
  }

  return (
    <PurchaseForm
      initialData={initialData}
      transactionType="PURCHASE_RETURN"
    />
  );
}

export default function CreatePurchaseReturnPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-500">Loading...</div>}>
      <CreatePurchaseReturnContent />
    </Suspense>
  );
}
