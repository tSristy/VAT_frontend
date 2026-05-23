"use client";

import React, { useState, useEffect } from "react";
import { Plus, Trash2, Save, FileText, ShoppingBag, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

export default function CreditNoteForm({ initialData = null, isViewOnly = false }) {
  const router = useRouter();
  const isEditMode = !!initialData;

  // 1. Initialize master state from initialData or defaults
  const [formData, setFormData] = useState({
    creditNoteNo: initialData?.creditNoteNo || `CRN-${Date.now().toString().slice(-6)}`,
    salesId: initialData?.salesId || "",
    customerId: initialData?.customerId || "",
    branchId: initialData?.branchId || "",
    date: initialData?.date || new Date().toISOString().split("T")[0],
    reason: initialData?.reason || "",
    totalAmount: initialData?.totalAmount || 0.00,
    totalVat: initialData?.totalVat || 0.00
  });

  // 2. Initialize details matrix rows
  const [items, setItems] = useState(
    initialData?.Details || [
      { id: crypto.randomUUID(), productId: "", qty: 1, rate: 0, amount: 0, vatRate: 15, vatAmount: 0 }
    ]
  );

  const dropdownMocks = {
    branches: [{ id: "b1", name: "Dhaka Core Hub" }, { id: "b2", name: "Chittagong Port Outlet" }],
    customers: [{ id: "c1", name: "Apex Retailers Ltd" }, { id: "c2", name: "Horizon Trade Sync" }],
    products: [
      { id: "p1", name: "Industrial Grade Polymer Base", price: 1250 },
      { id: "p2", name: "Standard Resin Compound Sub-A", price: 450 }
    ]
  };

  // 3. Real-time client-side calculation loop
  useEffect(() => {
    if (isViewOnly) return;

    let calculatedMasterAmount = 0;
    let calculatedMasterVat = 0;

    const computedItems = items.map(item => {
      const lineAmount = Number(item.qty || 0) * Number(item.rate || 0);
      const lineVatAmount = lineAmount * (Number(item.vatRate || 0) / 100);

      calculatedMasterAmount += lineAmount;
      calculatedMasterVat += lineVatAmount;

      return {
        ...item,
        amount: Number(lineAmount.toFixed(2)),
        vatAmount: Number(lineVatAmount.toFixed(2))
      };
    });

    if (JSON.stringify(computedItems) !== JSON.stringify(items)) {
      setItems(computedItems);
    }

    setFormData(prev => ({
      ...prev,
      totalAmount: Number(calculatedMasterAmount.toFixed(2)),
      totalVat: Number(calculatedMasterVat.toFixed(2))
    }));
  }, [items, isViewOnly]);

  const handleMasterChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleItemRowChange = (id, field, value) => {
    setItems(prevItems => prevItems.map(item => {
      if (item.id !== id) return item;

      if (field === "productId") {
        const productMatch = dropdownMocks.products.find(p => p.id === value);
        return {
          ...item,
          productId: value,
          rate: productMatch ? productMatch.price : 0
        };
      }

      return { ...item, [field]: value };
    }));
  };

  const addRowItem = () => {
    setItems([...items, { id: crypto.randomUUID(), productId: "", qty: 1, rate: 0, amount: 0, vatRate: 15, vatAmount: 0 }]);
  };

  const removeRowItem = (id) => {
    if (items.length === 1) return;
    setItems(items.filter(item => item.id !== id));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const databaseSubmissionPayload = {
      ...formData,
      details: items.map(({ id, ...rest }) => rest) // Strips temporary structural client IDs
    };

    console.log("Clean Action Payload Emitted:", databaseSubmissionPayload);
    alert(isEditMode ? "Ledger Updated Successfully!" : "Ledger Saved Successfully!");
    router.push("/sales/credit-note");
  };

  return (
    <div className="pb-8 px-8 max-w-7xl mx-auto space-y-6 bg-white min-h-screen">

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* HEADER CONTROL BAR WITH ACTION BUTTON */}
        <div className="sticky top-0 bg-white flex items-center justify-between border-b border-slate-100 pt-8 pb-5 z-20">
          <div className="flex items-center gap-4">
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                {isViewOnly ? "View Credit Note" : isEditMode ? "Edit Credit Note" : "Credit Note"}
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                {isViewOnly ? "Audit compliance immutable file view." : "Issue and register corporate return-sales tax adjustments."}
              </p>
            </div>
          </div>

          {/* Action Trigger in Header */}
          {!isViewOnly && (
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => router.back()} className="flex items-center gap-2 px-5 py-2 rounded-lg text-xs font-bold uppercase text-slate-500 hover:bg-slate-50 transition-all"
          >
                <ArrowLeft size={16} /> Go Back
              </button>
              <button type="submit" className="flex items-center gap-2 bg-accent-blue hover:bg-blue-700 text-white uppercase text-xs font-semibold py-2 px-4 rounded-lg shadow-sm transition-all cursor-pointer">
                <Save size={16} /> {isEditMode ? "Update Entry" : "Save Ledger Entry"}
              </button>
            </div>
          )}
        </div>

        {/* COMPACT 8 + 4 SPLIT SYSTEM ROW */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">

          {/* COLUMN 1: DOCUMENT HEADER (8/12 grid span) */}
          <div className="lg:col-span-8 p-5 bg-slate-50/50 rounded-xl border border-slate-100 flex flex-col justify-between space-y-4">
            <div className="flex items-center gap-2 text-slate-900 font-semibold text-xs tracking-wide uppercase">
              <FileText size={14} className="text-slate-400" />
              <span>Document Metadata</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">Number</label>
                <input type="text" name="creditNoteNo" value={formData.creditNoteNo} className="w-full bg-transparent text-slate-900 text-xs font-bold font-mono focus:outline-none" readOnly />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">Branch Node</label>
                <select name="branchId" value={formData.branchId} onChange={handleMasterChange} disabled={isViewOnly} className="w-full bg-transparent text-slate-800 text-xs font-medium focus:outline-none cursor-pointer disabled:opacity-60" required>
                  <option value="">Select Branch</option>
                  {dropdownMocks.branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">Customer Ledger</label>
                <select name="customerId" value={formData.customerId} onChange={handleMasterChange} disabled={isViewOnly} className="w-full bg-transparent text-slate-800 text-xs font-medium focus:outline-none cursor-pointer disabled:opacity-60" required>
                  <option value="">Select Customer</option>
                  {dropdownMocks.customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">Posting Date</label>
                <input type="date" name="date" value={formData.date} onChange={handleMasterChange} readOnly={isViewOnly} className="w-full bg-transparent text-slate-800 text-xs font-medium focus:outline-none" required />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-2">
              <div className="space-y-1 md:col-span-1">
                <label className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">Reference Invoice ID</label>
                <input type="text" name="salesId" value={formData.salesId} onChange={handleMasterChange} readOnly={isViewOnly} placeholder="Enter UUID" className="w-full bg-transparent text-slate-800 text-xs font-mono placeholder:text-slate-300 focus:outline-none" required />
              </div>

              <div className="space-y-1 md:col-span-3">
                <label className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">Reason for Issue</label>
                <input type="text" name="reason" value={formData.reason} onChange={handleMasterChange} readOnly={isViewOnly} placeholder="Provide audit compliance justification text..." className="w-full bg-transparent text-slate-800 text-xs placeholder:text-slate-300 focus:outline-none" required />
              </div>
            </div>
          </div>

          {/* COLUMN 2: REAL-TIME TAXABLE TOTAL FINANCIALS (4/12 grid span) */}
          <div className="lg:col-span-4 p-5 bg-slate-900 border border-slate-950 text-white rounded-xl flex flex-col justify-between space-y-4">
            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500 border-b border-slate-800 pb-2">
              Financial Summary Stream
            </div>

            <div className="space-y-3 flex-1 flex flex-col justify-center">
              <div className="flex justify-between text-xs text-slate-400">
                <span>Taxable Net Total:</span>
                <span className="font-mono font-medium">৳ {formData.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-400">
                <span>Tax Aggregate (VAT):</span>
                <span className="font-mono font-medium">৳ {formData.totalVat.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
            </div>

            <div className="flex justify-between items-baseline border-t border-slate-800 pt-3">
              <span className="text-xs font-semibold text-slate-300">Grand Total Amount</span>
              <span className="font-mono font-bold text-xl text-blue-400">
                ৳ {(formData.totalAmount + formData.totalVat).toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>

        </div>

        {/* SECTION 3: LINE ITEM TABLE */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-900 font-semibold text-xs tracking-wide uppercase">
              <ShoppingBag size={14} className="text-slate-400" />
              <span>Credit Note details</span>
            </div>
            {!isViewOnly && (
              <button type="button" onClick={addRowItem} className="flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 transition-colors">
                <Plus size={14} /> Add New Row
              </button>
            )}
          </div>

          <div className="border border-slate-100 rounded-xl overflow-hidden shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100">
                  <th className="w-10 px-4 py-3 text-center text-[10px] font-bold text-slate-400 uppercase tracking-wider">#</th>
                  <th className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Product Description</th>
                  <th className="w-24 px-4 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-center">Qty</th>
                  <th className="w-32 px-4 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">Unit Rate</th>
                  <th className="w-32 px-4 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">Net Amount</th>
                  <th className="w-24 px-4 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-center">VAT %</th>
                  <th className="w-32 px-4 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">VAT Amount</th>
                  {!isViewOnly && <th className="w-12 px-4 py-3 text-center"></th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-slate-50/20 transition-colors group">
                    <td className="px-4 py-3 text-center text-xs text-slate-400 font-mono">{idx + 1}</td>

                    <td className="px-2 py-1">
                      <select value={item.productId} onChange={(e) => handleItemRowChange(item.id, "productId", e.target.value)} disabled={isViewOnly} className="w-full bg-transparent border-none text-slate-800 text-xs focus:ring-0 focus:outline-none p-2 cursor-pointer disabled:opacity-60" required>
                        <option value="">Select an asset stock item...</option>
                        {dropdownMocks.products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                      </select>
                    </td>

                    <td className="px-2 py-1">
                      <input type="number" min="1" value={item.qty} onChange={(e) => handleItemRowChange(item.id, "qty", parseInt(e.target.value) || 0)} readOnly={isViewOnly} className="w-full bg-transparent border-none text-slate-800 text-xs text-center focus:ring-0 focus:outline-none p-2" required />
                    </td>

                    <td className="px-2 py-1">
                      <input type="number" min="0" step="0.01" value={item.rate} onChange={(e) => handleItemRowChange(item.id, "rate", parseFloat(e.target.value) || 0)} readOnly={isViewOnly} className="w-full bg-transparent border-none text-slate-800 text-xs text-right font-mono focus:ring-0 focus:outline-none p-2" required />
                    </td>

                    <td className="px-4 py-3 text-right text-xs font-mono font-medium text-slate-600">
                      ৳ {item.amount.toFixed(2)}
                    </td>

                    <td className="px-2 py-1">
                      <input type="number" min="0" max="100" value={item.vatRate} onChange={(e) => handleItemRowChange(item.id, "vatRate", parseFloat(e.target.value) || 0)} readOnly={isViewOnly} className="w-full bg-transparent border-none text-slate-800 text-xs text-center focus:ring-0 focus:outline-none p-2" required />
                    </td>

                    <td className="px-4 py-3 text-right text-xs font-mono font-medium text-slate-600">
                      ৳ {item.vatAmount.toFixed(2)}
                    </td>

                    {!isViewOnly && (
                      <td className="px-4 py-3 text-center">
                        <button type="button" disabled={items.length === 1} onClick={() => removeRowItem(item.id)} className="text-slate-300 hover:text-red-500 disabled:opacity-0 transition-colors p-1 rounded">
                          <Trash2 size={14} />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </form>
    </div>
  );
}