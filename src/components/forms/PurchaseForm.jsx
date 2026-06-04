"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  FileText,
  Package,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { createPurchase, updatePurchase } from "../../services/purchaseApi";
import { fetchCompanies } from "../../services/companyApi";
import { fetchBranches } from "../../services/branchApi";
import { fetchSuppliers } from "../../services/supplierApi";
import { getProducts } from "../../services/productApi";
import { fetchWarehouses } from "../../services/warehouseApi";

const transactionLabels = {
  PURCHASE: {
    title: "Purchase",
    newTitle: "New Purchase",
    editTitle: "Edit Purchase",
    viewTitle: "View Purchase",
    backPath: "/purchase",
  },
  PURCHASE_RETURN: {
    title: "Purchase Return",
    newTitle: "New Purchase Return",
    editTitle: "Edit Purchase Return",
    viewTitle: "View Purchase Return",
    backPath: "/purchase-return",
  },
  EXPORT_PURCHASE: {
    title: "Export Purchase",
    newTitle: "New Export Purchase",
    editTitle: "Edit Export Purchase",
    viewTitle: "View Export Purchase",
    backPath: "/export-purchase",
  },
};

const emptyItem = {
  warehouseId: "",
  productId: "",
  lineType: "ITEM",
  description: "",
  hsCode: "",
  batchNo: "",
  serialNo: "",
  expiryDate: "",
  uom: "",
  qty: 1,
  freeQty: 0,
  rate: 0,
  amount: 0,
  discountPercent: 0,
  discountAmount: 0,
  sdRate: 0,
  sdAmount: 0,
  vatRate: 15,
  vatAmount: 0,
  aitAmount: 0,
  atAmount: 0,
  customsDuty: 0,
  regulatoryDuty: 0,
  supplementaryDuty: 0,
  landedCost: 0,
  lineTotal: 0,
  remarks: "",
  expenses: [],
};

const emptyExpense = {
  purchaseItemId: "",
  expenseType: "OTHER",
  calculationType: "FIXED",
  rate: 0,
  qty: 1,
  amount: 0,
  remarks: "",
};

const purchaseExpenseTypeOptions = [
  { value: "FREIGHT", label: "Freight" },
  { value: "INSURANCE", label: "Insurance" },
  { value: "CUSTOM_DUTY", label: "Custom Duty" },
  { value: "REGULATORY_DUTY", label: "Regulatory Duty" },
  { value: "AIT", label: "AIT" },
  { value: "AT", label: "AT" },
  { value: "CNF", label: "CNF" },
  { value: "LABOUR", label: "Labour" },
  { value: "TRANSPORT", label: "Transport" },
  { value: "BANK_CHARGE", label: "Bank Charge" },
  { value: "OTHER", label: "Other" },
];

const expenseCalculationTypeOptions = [
  { value: "FIXED", label: "Fixed" },
  { value: "PERCENTAGE", label: "Percentage" },
];

const adjustmentTypeOptions = [
  { value: "", label: "Not Applicable" },
  { value: "QTY_AND_VALUE", label: "Quantity & Value" },
  { value: "VALUE_ONLY", label: "Value Only / Debit Note" },
];

const statusOptions = [
  { value: "DRAFT", label: "Draft" },
  { value: "APPROVED", label: "Approved" },
  { value: "POSTED", label: "Posted" },
  { value: "CANCELLED", label: "Cancelled" },
];

const lineTypeOptions = [
  { value: "ITEM", label: "Item" },
  { value: "SERVICE", label: "Service" },
  { value: "EXPENSE", label: "Expense" },
];

const buildInitialPurchaseItems = (initialData) => {
  if (!initialData?.items?.length) {
    return [{ ...emptyItem, expenses: [] }];
  }

  return initialData.items.map((item) => ({
    ...emptyItem,
    ...item,
    expenses:
      item.expenses ||
      (initialData.expenses || []).filter(
        (expense) => expense.purchaseItemId === item.id,
      ) ||
      [],
  }));
};

const getFirstValue = (row, keys, fallback = "") => {
  for (const key of keys) {
    if (row?.[key] !== undefined && row?.[key] !== null && row?.[key] !== "") {
      return row[key];
    }
  }
  return fallback;
};

const toNumber = (value) => Number(value || 0);
const money = (value) => Number(toNumber(value).toFixed(2));
const qtyNumber = (value) => Number(toNumber(value).toFixed(3));

const fieldLabelClass =
  "text-[10px] font-medium text-slate-400 uppercase tracking-wider";

const inputClass =
  "w-full bg-transparent text-slate-800 text-xs placeholder:text-slate-300 focus:outline-none read-only:text-slate-500";

const selectClass =
  "w-full bg-transparent text-slate-800 text-xs font-medium focus:outline-none cursor-pointer disabled:opacity-60";

const textareaClass =
  "w-full bg-transparent text-slate-800 text-xs placeholder:text-slate-300 focus:outline-none resize-none read-only:text-slate-500";

const calculateExpenseAmount = (expense, baseAmount = 0) => {
  const calculationType = expense.calculationType || "FIXED";
  const rate = toNumber(expense.rate);
  const qty = toNumber(expense.qty);

  if (calculationType === "PERCENTAGE") {
    return money((toNumber(baseAmount) * rate) / 100);
  }

  if (rate > 0 || qty > 0) {
    return money(rate * (qty || 1));
  }

  return money(expense.amount);
};

const calculatePurchaseLine = (item) => {
  const qty = toNumber(item.qty);
  const rate = toNumber(item.rate);
  const amount = money(qty * rate);

  const discountPercent = toNumber(item.discountPercent);
  const discountAmount = money((amount * discountPercent) / 100);
  const taxableAmount = money(amount - discountAmount);

  const sdAmount = money((taxableAmount * toNumber(item.sdRate)) / 100);
  const vatAmount = money(
    ((taxableAmount + sdAmount) * toNumber(item.vatRate)) / 100,
  );

  const aitAmount = money(item.aitAmount);
  const atAmount = money(item.atAmount);
  const customsDuty = money(item.customsDuty);
  const regulatoryDuty = money(item.regulatoryDuty);
  const supplementaryDuty = money(item.supplementaryDuty);

  const lineTotal = money(
    taxableAmount +
      sdAmount +
      vatAmount +
      aitAmount +
      atAmount +
      customsDuty +
      regulatoryDuty +
      supplementaryDuty,
  );

  const expenses = (item.expenses || []).map((expense) => ({
    ...expense,
    qty: toNumber(expense.qty),
    rate: toNumber(expense.rate),
    amount: calculateExpenseAmount(expense, amount),
  }));

  const expenseTotal = expenses.reduce(
    (sum, expense) => sum + toNumber(expense.amount),
    0,
  );

  return {
    ...item,
    qty: qtyNumber(item.qty),
    freeQty: qtyNumber(item.freeQty),
    rate: toNumber(item.rate),
    amount,
    discountPercent,
    discountAmount,
    sdRate: toNumber(item.sdRate),
    sdAmount,
    vatRate: toNumber(item.vatRate),
    vatAmount,
    aitAmount,
    atAmount,
    customsDuty,
    regulatoryDuty,
    supplementaryDuty,
    lineTotal,
    landedCost: money(lineTotal + expenseTotal),
    expenses,
  };
};

export default function PurchaseForm({
  initialData = null,
  isViewOnly = false,
  transactionType = "PURCHASE",
}) {
  const router = useRouter();
  const isEditMode = !!initialData?.id;
  const meta = transactionLabels[transactionType] || transactionLabels.PURCHASE;

  // 1. Initialize master state from initialData or defaults
  const [formData, setFormData] = useState({
    transactionType: initialData?.transactionType || transactionType,
    adjustmentType:
      initialData?.adjustmentType ||
      (transactionType === "PURCHASE_RETURN" ? "QTY_AND_VALUE" : ""),
    documentNo: initialData?.documentNo || "",
    referenceId: initialData?.referenceId || "",
    referenceNo: initialData?.referenceNo || "",
    companyId: initialData?.companyId || "",
    branchId: initialData?.branchId || "",
    supplierId: initialData?.supplierId || "",
    supplierBin: initialData?.supplierBin || "",
    supplierTin: initialData?.supplierTin || "",
    supplierNid: initialData?.supplierNid || "",
    challanNo: initialData?.challanNo || "",
    lcNo: initialData?.lcNo || "",
    country: initialData?.country || "",
    currency: initialData?.currency || "BDT",
    exchangeRate: initialData?.exchangeRate || 1,
    invoiceDate: initialData?.invoiceDate || "",
    dueDate: initialData?.dueDate || "",
    paidAmount: initialData?.paidAmount || 0,
    status: initialData?.status || "DRAFT",
    remarks: initialData?.remarks || "",
  });

  // 2. Initialize purchase item rows with nested item-level expenses
  const [items, setItems] = useState(buildInitialPurchaseItems(initialData));

  // 3. Lookup dropdown state
  const [companies, setCompanies] = useState([]);
  const [branches, setBranches] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isValueOnlyAdjustment = formData.adjustmentType === "VALUE_ONLY";

  // 4. Filter branch dropdown by selected company
  const filteredBranches = useMemo(() => {
    if (!formData.companyId) return branches;
    return branches.filter((branch) => branch.companyId === formData.companyId);
  }, [branches, formData.companyId]);

  // 5. Real-time purchase totals and item calculations
  const totals = useMemo(() => {
    const calculatedItems = items.map(calculatePurchaseLine);

    const totalQty = calculatedItems.reduce(
      (sum, item) => sum + toNumber(item.qty),
      0,
    );
    const totalAmount = calculatedItems.reduce(
      (sum, item) => sum + toNumber(item.amount),
      0,
    );
    const totalDiscount = calculatedItems.reduce(
      (sum, item) => sum + toNumber(item.discountAmount),
      0,
    );
    const totalSd = calculatedItems.reduce(
      (sum, item) => sum + toNumber(item.sdAmount),
      0,
    );
    const totalVat = calculatedItems.reduce(
      (sum, item) => sum + toNumber(item.vatAmount),
      0,
    );
    const totalExpense = calculatedItems.reduce((sum, item) => {
      const itemExpenseTotal = (item.expenses || []).reduce(
        (expenseSum, expense) => expenseSum + toNumber(expense.amount),
        0,
      );
      return sum + itemExpenseTotal;
    }, 0);
    const netAmount = money(
      totalAmount - totalDiscount + totalSd + totalVat + totalExpense,
    );

    return {
      calculatedItems,
      totalQty: qtyNumber(totalQty),
      totalAmount: money(totalAmount),
      totalDiscount: money(totalDiscount),
      totalSd: money(totalSd),
      totalVat: money(totalVat),
      totalExpense: money(totalExpense),
      netAmount,
    };
  }, [items]);

  // 6. Load form dropdown data
  useEffect(() => {
    const loadLookups = async () => {
      try {
        const [
          companyRows,
          branchRows,
          supplierRows,
          productRows,
          warehouseRows,
        ] = await Promise.all([
          fetchCompanies(),
          fetchBranches(),
          fetchSuppliers(),
          getProducts(),
          fetchWarehouses(),
        ]);

        setCompanies(companyRows || []);
        setBranches(branchRows || []);
        setSuppliers(supplierRows || []);
        setProducts(productRows || []);
        setWarehouses(warehouseRows || []);
      } catch (loadError) {
        setError(loadError.message || "Failed to load purchase lookups");
      }
    };

    loadLookups();
  }, []);

  // 7. Master field change handler
  const handleMasterChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => {
      if (name === "companyId") {
        return {
          ...prev,
          companyId: value,
          branchId: "",
        };
      }

      if (name === "supplierId") {
        const supplier = suppliers.find((row) => row.id === value);

        return {
          ...prev,
          supplierId: value,
          supplierBin: getFirstValue(
            supplier,
            ["binNo", "binNumber", "supplierBin", "bin"],
            "",
          ),
          supplierTin: getFirstValue(
            supplier,
            ["tinNo", "tinNumber", "supplierTin", "tin"],
            "",
          ),
          supplierNid: getFirstValue(
            supplier,
            ["nidNo", "nidNumber", "supplierNid", "nid"],
            "",
          ),
        };
      }

      return {
        ...prev,
        [name]: value,
      };
    });
  };

  // 8. Purchase item row change handler
  const handleItemChange = (index, e) => {
    const { name, value } = e.target;

    setItems((prev) =>
      prev.map((item, itemIndex) => {
        if (itemIndex !== index) return item;

        const nextItem = {
          ...item,
          [name]: value,
        };

        if (name === "productId") {
          const product = products.find((row) => row.id === value);
          nextItem.description = getFirstValue(
            product,
            ["name", "description"],
            nextItem.description,
          );
          nextItem.uom = getFirstValue(
            product,
            ["uom", "purchaseUom"],
            nextItem.uom,
          );
          nextItem.hsCode = getFirstValue(
            product,
            ["hsCode", "hscode", "hs_code"],
            nextItem.hsCode,
          );
          nextItem.vatRate = getFirstValue(
            product,
            ["vatRate"],
            nextItem.vatRate,
          );
          nextItem.sdRate = getFirstValue(product, ["sdRate"], nextItem.sdRate);
          nextItem.rate = getFirstValue(
            product,
            ["purchaseRate", "standardCost", "averageCost", "rate"],
            nextItem.rate,
          );
        }

        return nextItem;
      }),
    );
  };

  // 9. Nested expense row change handler
  const handleExpenseChange = (itemIndex, expenseIndex, e) => {
    const { name, value } = e.target;

    setItems((prev) =>
      prev.map((item, currentItemIndex) => {
        if (currentItemIndex !== itemIndex) return item;

        const nextExpenses = (item.expenses || []).map(
          (expense, currentExpenseIndex) => {
            if (currentExpenseIndex !== expenseIndex) return expense;

            return {
              ...expense,
              [name]: value,
              ...(name === "calculationType" && value === "PERCENTAGE"
                ? { qty: 0 }
                : {}),
            };
          },
        );

        return {
          ...item,
          expenses: nextExpenses,
        };
      }),
    );
  };

  const addExpense = (itemIndex) => {
    setItems((prev) =>
      prev.map((item, currentItemIndex) => {
        if (currentItemIndex !== itemIndex) return item;

        return {
          ...item,
          expenses: [...(item.expenses || []), { ...emptyExpense }],
        };
      }),
    );
  };

  const removeExpense = (itemIndex, expenseIndex) => {
    setItems((prev) =>
      prev.map((item, currentItemIndex) => {
        if (currentItemIndex !== itemIndex) return item;

        return {
          ...item,
          expenses: (item.expenses || []).filter(
            (_, currentExpenseIndex) => currentExpenseIndex !== expenseIndex,
          ),
        };
      }),
    );
  };

  const addItem = () => {
    setItems((prev) => [...prev, { ...emptyItem, expenses: [] }]);
  };

  const removeItem = (index) => {
    setItems((prev) => prev.filter((_, itemIndex) => itemIndex !== index));
  };

  const buildPayload = () => ({
    ...formData,
    transactionType,
    adjustmentType: formData.adjustmentType || null,
    totalQty: totals.totalQty,
    totalAmount: totals.totalAmount,
    totalDiscount: totals.totalDiscount,
    totalSd: totals.totalSd,
    totalVat: totals.totalVat,
    totalExpense: totals.totalExpense,
    netAmount: totals.netAmount,
    exchangeRate: toNumber(formData.exchangeRate) || 1,
    paidAmount: toNumber(formData.paidAmount),
    items: totals.calculatedItems.map(
      ({
        id,
        purchaseId,
        createdAt,
        updatedAt,
        expenses: itemExpenses = [],
        ...item
      }) => ({
        ...item,
        qty: toNumber(item.qty),
        freeQty: toNumber(item.freeQty),
        rate: toNumber(item.rate),
        amount: toNumber(item.amount),
        discountPercent: toNumber(item.discountPercent),
        discountAmount: toNumber(item.discountAmount),
        sdRate: toNumber(item.sdRate),
        sdAmount: toNumber(item.sdAmount),
        vatRate: toNumber(item.vatRate),
        vatAmount: toNumber(item.vatAmount),
        aitAmount: toNumber(item.aitAmount),
        atAmount: toNumber(item.atAmount),
        customsDuty: toNumber(item.customsDuty),
        regulatoryDuty: toNumber(item.regulatoryDuty),
        supplementaryDuty: toNumber(item.supplementaryDuty),
        landedCost: toNumber(item.landedCost),
        lineTotal: toNumber(item.lineTotal),
        expenses: itemExpenses.map(
          ({
            id,
            purchaseId,
            purchaseItemId,
            createdAt,
            updatedAt,
            ...expense
          }) => ({
            ...expense,
            rate: toNumber(expense.rate),
            qty: toNumber(expense.qty),
            amount: toNumber(expense.amount),
          }),
        ),
      }),
    ),
    expenses: [],
  });

  // 10. Submit purchase transaction
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setIsSubmitting(true);

    try {
      const payload = buildPayload();

      if (isEditMode) {
        await updatePurchase(initialData.id, payload);
      } else {
        await createPurchase(payload);
      }

      router.push(meta.backPath);
      router.refresh();
    } catch (submitError) {
      setError(submitError.message || "Failed to save purchase transaction");
    } finally {
      setIsSubmitting(false);
    }
  };

  const pageTitle = isViewOnly
    ? meta.viewTitle
    : isEditMode
      ? meta.editTitle
      : meta.newTitle;

  return (
    <div className="pb-8 px-8 max-w-7xl mx-auto space-y-6 bg-white min-h-screen">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* HEADER */}
        <div className="sticky top-0 bg-white flex items-center justify-between border-b border-slate-100 pt-8 pb-5 z-20">
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              {pageTitle}
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Same purchase model, separated by transaction type:{" "}
              {transactionType}
            </p>
          </div>

          {!isViewOnly && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => router.back()}
                className="flex items-center gap-2 px-5 py-2 rounded-lg text-xs font-bold uppercase text-slate-500 hover:bg-slate-50 transition-all"
              >
                <ArrowLeft size={16} /> Go Back
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-2 bg-accent-blue hover:bg-blue-700 text-white uppercase text-xs font-semibold py-2 px-4 rounded-lg shadow-sm transition-all cursor-pointer disabled:opacity-70"
              >
                <Save size={16} />{" "}
                {isSubmitting ? "Saving..." : "Save Transaction"}
              </button>
            </div>
          )}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-xs p-3 rounded-lg">
            {error}
          </div>
        )}

        {/* SECTION 1: PURCHASE MASTER */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT CARD */}
          <div className="lg:col-span-8 p-5 bg-slate-50/50 rounded-xl border border-slate-100 space-y-4">
            <div className="flex items-center gap-2 text-slate-900 font-semibold text-xs tracking-wide uppercase">
              <FileText size={14} className="text-slate-400" />
              <span>Purchase Document Metadata</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <PlainInput
                name="documentNo"
                label="Document No"
                value={formData.documentNo}
                onChange={handleMasterChange}
                readOnly={isViewOnly}
                placeholder="Auto/manual document no"
              />
              <PlainSelect
                name="companyId"
                label="Company"
                value={formData.companyId}
                onChange={handleMasterChange}
                disabled={isViewOnly}
                required
                options={companies.map((company) => ({
                  value: company.id,
                  label: company.name,
                }))}
                placeholder="Select Company"
              />
              <PlainSelect
                name="branchId"
                label="Branch"
                value={formData.branchId}
                onChange={handleMasterChange}
                disabled={isViewOnly || !formData.companyId}
                required
                options={filteredBranches.map((branch) => ({
                  value: branch.id,
                  label: branch.name,
                }))}
                placeholder={
                  formData.companyId ? "Select Branch" : "Select Company First"
                }
              />
              <PlainSelect
                name="supplierId"
                label="Supplier"
                value={formData.supplierId}
                onChange={handleMasterChange}
                disabled={isViewOnly}
                options={suppliers.map((supplier) => ({
                  value: supplier.id,
                  label: supplier.name,
                }))}
                placeholder="Select Supplier"
              />
              <PlainInput
                name="supplierBin"
                label="Supplier BIN"
                value={formData.supplierBin}
                onChange={handleMasterChange}
                readOnly={isViewOnly}
                placeholder="Auto from supplier"
              />
              <PlainInput
                name="supplierTin"
                label="Supplier TIN"
                value={formData.supplierTin}
                onChange={handleMasterChange}
                readOnly={isViewOnly}
                placeholder="Auto/manual"
              />
              <PlainInput
                name="supplierNid"
                label="Supplier NID"
                value={formData.supplierNid}
                onChange={handleMasterChange}
                readOnly={isViewOnly}
                placeholder="Auto/manual"
              />
              <PlainInput
                type="date"
                name="invoiceDate"
                label="Invoice Date"
                value={formData.invoiceDate}
                onChange={handleMasterChange}
                readOnly={isViewOnly}
              />
              <PlainInput
                type="date"
                name="dueDate"
                label="Due Date"
                value={formData.dueDate}
                onChange={handleMasterChange}
                readOnly={isViewOnly}
              />
              <PlainSelect
                name="adjustmentType"
                label="Adjustment Type"
                value={formData.adjustmentType}
                onChange={handleMasterChange}
                disabled={isViewOnly}
                options={adjustmentTypeOptions}
                placeholder="Select Adjustment Type"
                required={transactionType === "PURCHASE_RETURN"}
              />
              <PlainInput
                name="referenceNo"
                label="Reference No"
                value={formData.referenceNo}
                onChange={handleMasterChange}
                readOnly={isViewOnly}
                placeholder="Original purchase document no"
              />
              <PlainInput
                name="challanNo"
                label="Challan No"
                value={formData.challanNo}
                onChange={handleMasterChange}
                readOnly={isViewOnly}
              />
              <PlainInput
                name="lcNo"
                label="LC No"
                value={formData.lcNo}
                onChange={handleMasterChange}
                readOnly={isViewOnly}
              />
              <PlainInput
                name="country"
                label="Country"
                value={formData.country}
                onChange={handleMasterChange}
                readOnly={isViewOnly}
              />
              <PlainInput
                name="currency"
                label="Currency"
                value={formData.currency}
                onChange={handleMasterChange}
                readOnly={isViewOnly}
              />
              <PlainInput
                type="number"
                name="exchangeRate"
                label="Exchange Rate"
                value={formData.exchangeRate}
                onChange={handleMasterChange}
                readOnly={isViewOnly}
              />
              <PlainInput
                type="number"
                name="paidAmount"
                label="Paid Amount"
                value={formData.paidAmount}
                onChange={handleMasterChange}
                readOnly={isViewOnly}
              />
              <PlainSelect
                name="status"
                label="Status"
                value={formData.status}
                onChange={handleMasterChange}
                disabled={isViewOnly}
                options={statusOptions}
                placeholder="Select Status"
              />
              <PlainTextarea
                name="remarks"
                label="Remarks"
                value={formData.remarks}
                onChange={handleMasterChange}
                readOnly={isViewOnly}
              />
            </div>
          </div>

          {/* RIGHT SUMMARY CARD */}
          <div className="lg:col-span-4 p-5 bg-slate-900 border border-slate-950 text-white rounded-xl space-y-4">
            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500 border-b border-slate-800 pb-2">
              Purchase Summary Stream
            </div>
            <SummaryRow label="Transaction" value={transactionType} />
            <SummaryRow
              label="Total Qty"
              value={formatNumber(totals.totalQty)}
            />
            <SummaryRow
              label="Total Amount"
              value={`৳ ${formatMoney(totals.totalAmount)}`}
            />
            <SummaryRow
              label="Discount"
              value={`৳ ${formatMoney(totals.totalDiscount)}`}
            />
            <SummaryRow label="SD" value={`৳ ${formatMoney(totals.totalSd)}`} />
            <SummaryRow
              label="VAT"
              value={`৳ ${formatMoney(totals.totalVat)}`}
            />
            <SummaryRow
              label="Expense"
              value={`৳ ${formatMoney(totals.totalExpense)}`}
            />
            <SummaryRow
              label="Paid"
              value={`৳ ${formatMoney(formData.paidAmount)}`}
            />
            <div className="flex justify-between items-baseline border-t border-slate-800 pt-3">
              <span className="text-xs font-semibold text-slate-300">
                Net Amount
              </span>
              <span className="font-mono font-bold text-xl text-blue-400">
                ৳ {formatMoney(totals.netAmount)}
              </span>
            </div>
          </div>
        </div>

        {/* SECTION 2: PURCHASE ITEM ROWS */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-900 font-semibold text-xs tracking-wide uppercase">
              <Package size={14} className="text-slate-400" />
              <span>Purchase Item Rows</span>
            </div>
            {!isViewOnly && (
              <button
                type="button"
                onClick={addItem}
                className="flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
              >
                <Plus size={14} /> Add Item
              </button>
            )}
          </div>

          <div className="space-y-4">
            {items.map((item, index) => {
              const calculated =
                totals.calculatedItems[index] || calculatePurchaseLine(item);

              return (
                <div
                  key={index}
                  className="p-5 bg-slate-50/50 rounded-xl border border-slate-100 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700 uppercase">
                      Item Row #{index + 1}
                    </span>
                    {!isViewOnly && items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItem(index)}
                        className="text-red-500 text-xs font-bold flex items-center gap-1"
                      >
                        <Trash2 size={13} /> Remove
                      </button>
                    )}
                  </div>

                  {/* ITEM FIELDS */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <PlainSelect
                      name="warehouseId"
                      label="Warehouse"
                      value={item.warehouseId}
                      onChange={(e) => handleItemChange(index, e)}
                      disabled={isViewOnly}
                      required
                      options={warehouses.map((warehouse) => ({
                        value: warehouse.id,
                        label: warehouse.warehouseName || warehouse.name,
                      }))}
                      placeholder="Select Warehouse"
                    />
                    <PlainSelect
                      name="productId"
                      label="Product"
                      value={item.productId}
                      onChange={(e) => handleItemChange(index, e)}
                      disabled={isViewOnly}
                      required
                      options={products.map((product) => ({
                        value: product.id,
                        label: product.name,
                      }))}
                      placeholder="Select Product"
                    />
                    <PlainSelect
                      name="lineType"
                      label="Line Type"
                      value={item.lineType}
                      onChange={(e) => handleItemChange(index, e)}
                      disabled={isViewOnly}
                      options={lineTypeOptions}
                    />
                    <PlainInput
                      name="description"
                      label="Description"
                      value={item.description}
                      onChange={(e) => handleItemChange(index, e)}
                      readOnly={isViewOnly}
                    />
                    <PlainInput
                      name="hsCode"
                      label="HS Code"
                      value={item.hsCode}
                      onChange={(e) => handleItemChange(index, e)}
                      readOnly={isViewOnly}
                    />
                    <PlainInput
                      name="uom"
                      label="UOM"
                      value={item.uom}
                      onChange={(e) => handleItemChange(index, e)}
                      readOnly={isViewOnly}
                    />
                    <PlainInput
                      type="number"
                      name="qty"
                      label={isValueOnlyAdjustment ? "Qty Read Only" : "Qty"}
                      value={item.qty}
                      onChange={(e) => handleItemChange(index, e)}
                      readOnly={isViewOnly || isValueOnlyAdjustment}
                      required={!isValueOnlyAdjustment}
                    />
                    <PlainInput
                      type="number"
                      name="freeQty"
                      label="Free Qty"
                      value={item.freeQty}
                      onChange={(e) => handleItemChange(index, e)}
                      readOnly={isViewOnly}
                    />
                    <PlainInput
                      type="number"
                      name="rate"
                      label="Rate"
                      value={item.rate}
                      onChange={(e) => handleItemChange(index, e)}
                      readOnly={isViewOnly}
                    />
                    <PlainInput
                      type="number"
                      name="amount"
                      label="Amount"
                      value={calculated.amount}
                      onChange={(e) => handleItemChange(index, e)}
                      readOnly
                    />
                    <PlainInput
                      type="number"
                      name="discountPercent"
                      label="Discount %"
                      value={item.discountPercent}
                      onChange={(e) => handleItemChange(index, e)}
                      readOnly={isViewOnly}
                    />
                    <PlainInput
                      type="number"
                      name="discountAmount"
                      label="Discount Amount"
                      value={calculated.discountAmount}
                      onChange={(e) => handleItemChange(index, e)}
                      readOnly
                    />
                    <PlainInput
                      type="number"
                      name="sdRate"
                      label="SD %"
                      value={item.sdRate}
                      onChange={(e) => handleItemChange(index, e)}
                      readOnly={isViewOnly}
                    />
                    <PlainInput
                      type="number"
                      name="sdAmount"
                      label="SD Amount"
                      value={calculated.sdAmount}
                      onChange={(e) => handleItemChange(index, e)}
                      readOnly
                    />
                    <PlainInput
                      type="number"
                      name="vatRate"
                      label="VAT %"
                      value={item.vatRate}
                      onChange={(e) => handleItemChange(index, e)}
                      readOnly={isViewOnly}
                    />
                    <PlainInput
                      type="number"
                      name="vatAmount"
                      label="VAT Amount"
                      value={calculated.vatAmount}
                      onChange={(e) => handleItemChange(index, e)}
                      readOnly
                    />
                    <PlainInput
                      type="number"
                      name="aitAmount"
                      label="AIT Amount"
                      value={item.aitAmount}
                      onChange={(e) => handleItemChange(index, e)}
                      readOnly={isViewOnly}
                    />
                    <PlainInput
                      type="number"
                      name="atAmount"
                      label="AT Amount"
                      value={item.atAmount}
                      onChange={(e) => handleItemChange(index, e)}
                      readOnly={isViewOnly}
                    />
                    <PlainInput
                      type="number"
                      name="customsDuty"
                      label="Customs Duty"
                      value={item.customsDuty}
                      onChange={(e) => handleItemChange(index, e)}
                      readOnly={isViewOnly}
                    />
                    <PlainInput
                      type="number"
                      name="regulatoryDuty"
                      label="Regulatory Duty"
                      value={item.regulatoryDuty}
                      onChange={(e) => handleItemChange(index, e)}
                      readOnly={isViewOnly}
                    />
                    <PlainInput
                      type="number"
                      name="supplementaryDuty"
                      label="Supplementary Duty"
                      value={item.supplementaryDuty}
                      onChange={(e) => handleItemChange(index, e)}
                      readOnly={isViewOnly}
                    />
                    <PlainInput
                      type="number"
                      name="lineTotal"
                      label="Line Total"
                      value={calculated.lineTotal}
                      onChange={(e) => handleItemChange(index, e)}
                      readOnly
                    />
                    <PlainInput
                      type="number"
                      name="landedCost"
                      label="Landed Cost"
                      value={calculated.landedCost}
                      onChange={(e) => handleItemChange(index, e)}
                      readOnly
                    />
                    <PlainInput
                      name="batchNo"
                      label="Batch No"
                      value={item.batchNo}
                      onChange={(e) => handleItemChange(index, e)}
                      readOnly={isViewOnly}
                    />
                    <PlainInput
                      name="serialNo"
                      label="Serial No"
                      value={item.serialNo}
                      onChange={(e) => handleItemChange(index, e)}
                      readOnly={isViewOnly}
                    />
                    <PlainInput
                      type="date"
                      name="expiryDate"
                      label="Expiry Date"
                      value={item.expiryDate}
                      onChange={(e) => handleItemChange(index, e)}
                      readOnly={isViewOnly}
                    />
                    <PlainInput
                      name="remarks"
                      label="Remarks"
                      value={item.remarks}
                      onChange={(e) => handleItemChange(index, e)}
                      readOnly={isViewOnly}
                    />
                  </div>

                  <div className="border-t border-slate-200 pt-4 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-slate-700 font-semibold text-xs tracking-wide uppercase">
                        <FileText size={13} className="text-slate-400" />
                        <span>Purchase Expenses for Item Row #{index + 1}</span>
                      </div>

                      {!isViewOnly && (
                        <button
                          type="button"
                          onClick={() => addExpense(index)}
                          className="flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
                        >
                          <Plus size={13} />
                          Add Expense
                        </button>
                      )}
                    </div>

                    {(item.expenses || []).length === 0 ? (
                      <div className="text-xs text-slate-400 bg-white border border-dashed border-slate-200 rounded-lg p-3">
                        No expenses added for this item.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {(item.expenses || []).map((expense, expenseIndex) => {
                          const calculatedExpense =
                            calculated.expenses?.[expenseIndex] || expense;

                          return (
                            <div
                              key={expenseIndex}
                              className="bg-white rounded-lg border border-slate-100 p-3"
                            >
                              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                                <div className="md:col-span-2">
                                  <PlainSelect
                                    name="expenseType"
                                    label={`Expense #${expenseIndex + 1}`}
                                    value={expense.expenseType}
                                    onChange={(e) =>
                                      handleExpenseChange(
                                        index,
                                        expenseIndex,
                                        e,
                                      )
                                    }
                                    disabled={isViewOnly}
                                    options={purchaseExpenseTypeOptions}
                                  />
                                </div>

                                <div className="md:col-span-2">
                                  <PlainSelect
                                    name="calculationType"
                                    label="Calculation"
                                    value={expense.calculationType}
                                    onChange={(e) =>
                                      handleExpenseChange(
                                        index,
                                        expenseIndex,
                                        e,
                                      )
                                    }
                                    disabled={isViewOnly}
                                    options={expenseCalculationTypeOptions}
                                  />
                                </div>

                                <div className="md:col-span-2">
                                  <PlainInput
                                    type="number"
                                    name="rate"
                                    label={
                                      expense.calculationType === "PERCENTAGE"
                                        ? "Rate %"
                                        : "Rate"
                                    }
                                    value={expense.rate}
                                    onChange={(e) =>
                                      handleExpenseChange(
                                        index,
                                        expenseIndex,
                                        e,
                                      )
                                    }
                                    readOnly={isViewOnly}
                                  />
                                </div>

                                <div className="md:col-span-1">
                                  <PlainInput
                                    type="number"
                                    name="qty"
                                    label="Qty"
                                    value={expense.qty}
                                    onChange={(e) =>
                                      handleExpenseChange(
                                        index,
                                        expenseIndex,
                                        e,
                                      )
                                    }
                                    readOnly={
                                      isViewOnly ||
                                      expense.calculationType === "PERCENTAGE"
                                    }
                                  />
                                </div>

                                <div className="md:col-span-2">
                                  <PlainInput
                                    type="number"
                                    name="amount"
                                    label="Amount"
                                    value={calculatedExpense.amount}
                                    onChange={(e) =>
                                      handleExpenseChange(
                                        index,
                                        expenseIndex,
                                        e,
                                      )
                                    }
                                    readOnly
                                  />
                                </div>

                                <div className="md:col-span-2">
                                  <PlainInput
                                    name="remarks"
                                    label="Remarks"
                                    value={expense.remarks}
                                    onChange={(e) =>
                                      handleExpenseChange(
                                        index,
                                        expenseIndex,
                                        e,
                                      )
                                    }
                                    readOnly={isViewOnly}
                                  />
                                </div>

                                {!isViewOnly && (
                                  <div className="md:col-span-1 flex md:justify-end">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        removeExpense(index, expenseIndex)
                                      }
                                      className="inline-flex items-center gap-1 text-red-500 text-xs font-bold hover:text-red-600"
                                    >
                                      <Trash2 size={12} />
                                      Remove
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </form>
    </div>
  );
}

function SummaryRow({ label, value }) {
  return (
    <div className="flex justify-between text-xs text-slate-400">
      <span>{label}:</span>
      <span className="font-mono font-medium">{value}</span>
    </div>
  );
}

function PlainInput({
  type = "text",
  name,
  label,
  value,
  onChange,
  placeholder = "",
  readOnly = false,
  required = false,
}) {
  return (
    <div className="space-y-1">
      <label className={fieldLabelClass}>{label}</label>
      <input
        type={type}
        name={name}
        value={value ?? ""}
        onChange={onChange}
        required={required}
        readOnly={readOnly}
        placeholder={placeholder}
        className={inputClass}
      />
    </div>
  );
}

function PlainTextarea({
  name,
  label,
  value,
  onChange,
  placeholder = "",
  readOnly = false,
  required = false,
}) {
  return (
    <div className="space-y-1 md:col-span-3">
      <label className={fieldLabelClass}>{label}</label>
      <textarea
        name={name}
        value={value ?? ""}
        onChange={onChange}
        required={required}
        readOnly={readOnly}
        placeholder={placeholder}
        rows={2}
        className={textareaClass}
      />
    </div>
  );
}

function PlainSelect({
  name,
  label,
  value,
  onChange,
  placeholder = "Select",
  options = [],
  required = false,
  disabled = false,
}) {
  return (
    <div className="space-y-1">
      <label className={fieldLabelClass}>{label}</label>
      <select
        name={name}
        value={value ?? ""}
        onChange={onChange}
        required={required}
        disabled={disabled}
        className={selectClass}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function formatMoney(value) {
  return Number(value || 0).toFixed(2);
}

function formatNumber(value) {
  return Number(value || 0).toFixed(3);
}
