"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import SalesForm from "../../../../components/forms/SalesForm.jsx";
import { getSingleSales } from "../../../../services/salesApi.js";

function CreateSalesReturnPageContent() {
  const searchParams = useSearchParams();
  const referenceId = searchParams.get("referenceId");

  const [initialData, setInitialData] = useState(null);
  const [loading, setLoading] = useState(Boolean(referenceId));

  useEffect(() => {
    const loadReferenceSales = async () => {
      if (!referenceId) return;

      try {
        const originalSales = await getSingleSales(referenceId);

        const copiedData = {
          transactionType: "SALES_RETURN",
          adjustmentType: "QTY_AND_VALUE",

          documentNo: "",

          referenceId: originalSales.id,
          referenceNo: originalSales.documentNo,

          companyId: originalSales.companyId || "",
          branchId: originalSales.branchId || "",
          customerId: originalSales.customerId || "",
          customerBin: originalSales.customerBin || "",
          customerTin: originalSales.customerTin || "",
          customerNid: originalSales.customerNid || "",
          customerName: originalSales.customerName || "",

          country: originalSales.country || "",
          currency: originalSales.currency || "BDT",
          exchangeRate: originalSales.exchangeRate || 1,

          invoiceDate: "",
          dueDate: "",
          receivedAmount: 0,
          status: "DRAFT",
          remarks: `Sales return against ${originalSales.documentNo || ""}`,

          items: (originalSales.items || []).map((item) => ({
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
            exportRate: item.exportRate || 0,
            lineTotal: item.lineTotal || 0,
            remarks: item.remarks || "",
          })),

          expenses: [],
        };

        setInitialData(copiedData);
      } catch (error) {
        console.log(error);
        alert("Failed to load reference sales");
      } finally {
        setLoading(false);
      }
    };

    loadReferenceSales();
  }, [referenceId]);

  if (loading) {
    return (
      <div className="p-8 text-sm text-slate-500">
        Loading reference sales...
      </div>
    );
  }

  return (
    <SalesForm
      initialData={initialData}
      transactionType="SALES_RETURN"
    />
  );
}

export default function CreateSalesReturnPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-500">Loading...</div>}>
      <CreateSalesReturnPageContent />
    </Suspense>
  );
}
