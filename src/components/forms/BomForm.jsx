"use client";

import React, { useState, useEffect } from "react";
import {
  Plus,
  Trash2,
  Save,
  Settings,
  ArrowLeft,
  Beaker,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { createBom, updateBom } from "../../services/bomApi";

export default function BomForm({ initialData = null, isViewOnly = false }) {
  const router = useRouter();
  const isEditMode = !!initialData;

  const [submitting, setSubmitting] = useState(false);

  const createEmptyItem = (sortOrder = 1) => ({
    id: crypto.randomUUID(),
    itemType: "RAW_MATERIAL",
    productId: "",
    warehouseId: "",
    description: "",
    uom: "KG",
    qty: 1,
    wastagePercent: 0,
    wastageQty: 0,
    requiredQty: 1,
    standardRate: 0,
    standardAmount: 0,
    batchNo: "",
    remarks: "",
    sortOrder,
    isActive: true,
  });

  const [formData, setFormData] = useState({
    bomCode: initialData?.bomCode || `BOM-${Date.now().toString().slice(-6)}`,
    productId: initialData?.productId || "",
    versionNo: initialData?.versionNo || "1.0",
    batchQty: initialData?.batchQty || 1,
    effectiveDate:
      initialData?.effectiveDate || new Date().toISOString().split("T")[0],
    expiryDate: initialData?.expiryDate || "",
    status: initialData?.status || "ACTIVE",
    remarks: initialData?.remarks || "",
    estimatedCost: 0,
  });

  const [items, setItems] = useState(
    initialData?.Details?.length
      ? initialData.Details.map((item, index) => ({
        id: item.id || crypto.randomUUID(),
        itemType: item.itemType || "RAW_MATERIAL",
        productId: item.productId || "",
        warehouseId: item.warehouseId || "",
        description: item.description || "",
        uom: item.uom || "KG",
        qty: Number(item.qty || 0),
        wastagePercent: Number(item.wastagePercent || 0),
        wastageQty: Number(item.wastageQty || 0),
        requiredQty: Number(item.requiredQty || item.qty || 0),
        standardRate: Number(item.standardRate || 0),
        standardAmount: Number(item.standardAmount || 0),
        batchNo: item.batchNo || "",
        remarks: item.remarks || "",
        sortOrder: Number(item.sortOrder || index + 1),
        isActive: item.isActive ?? true,
      }))
      : [createEmptyItem(1)]
  );

  const dropdownMocks = {
    products: [
      {
        id: "11111111-1111-1111-1111-111111111111",
        name: "Industrial Grade Copper Wire",
      },
      {
        id: "22222222-2222-2222-2222-222222222222",
        name: "Solar Panel 500W",
      },
    ],
    rawMaterials: [
      {
        id: "33333333-3333-3333-3333-333333333333",
        name: "Raw Copper Scrap",
        defaultUom: "KG",
        cost: 8.5,
      },
      {
        id: "44444444-4444-4444-4444-444444444444",
        name: "Chemical Solvent A",
        defaultUom: "LTR",
        cost: 45,
      },
    ],
    warehouses: [
      {
        id: "55555555-5555-5555-5555-555555555555",
        name: "Main Raw Material Store",
      },
      {
        id: "66666666-6666-6666-6666-666666666666",
        name: "Production Floor Store",
      },
    ],
  };

  const itemTypeOptions = [
    "RAW_MATERIAL",
    "PACKAGING",
    "SERVICE",
    "BY_PRODUCT",
    "WASTAGE",
  ];

  const uomOptions = ["PCS", "KG", "LTR", "MTR", "BOX", "DOZEN", "TON"];

  useEffect(() => {
    if (initialData) {
      setFormData((prev) => ({
        ...prev,
        ...initialData,
      }));

      if (initialData.Details?.length) {
        const parsedDetails = initialData.Details.map((item, index) => ({
          id: item.id || crypto.randomUUID(),
          itemType: item.itemType || "RAW_MATERIAL",
          productId: item.productId || "",
          warehouseId: item.warehouseId || "",
          description: item.description || "",
          uom: item.uom || "KG",
          qty: Number(item.qty || 0),
          wastagePercent: Number(item.wastagePercent || 0),
          wastageQty: Number(item.wastageQty || 0),
          requiredQty: Number(item.requiredQty || item.qty || 0),
          standardRate: Number(item.standardRate || 0),
          standardAmount: Number(item.standardAmount || 0),
          batchNo: item.batchNo || "",
          remarks: item.remarks || "",
          sortOrder: Number(item.sortOrder || index + 1),
          isActive: item.isActive ?? true,
        }));

        setItems(parsedDetails);
      }
    }
  }, [initialData]);

  useEffect(() => {
    if (isViewOnly) return;

    let totalRecipeCost = 0;

    const computedItems = items.map((item, index) => {
      const qty = Number(item.qty || 0);
      const wastagePercent = Number(item.wastagePercent || 0);
      const wastageQty = Number(((qty * wastagePercent) / 100).toFixed(3));
      const requiredQty = Number((qty + wastageQty).toFixed(3));
      const standardRate = Number(item.standardRate || 0);
      const standardAmount = Number((requiredQty * standardRate).toFixed(2));

      totalRecipeCost += standardAmount;

      return {
        ...item,
        wastageQty,
        requiredQty,
        standardAmount,
        sortOrder: index + 1,
      };
    });

    if (JSON.stringify(computedItems) !== JSON.stringify(items)) {
      setItems(computedItems);
    }

    setFormData((prev) => ({
      ...prev,
      estimatedCost: Number(totalRecipeCost.toFixed(2)),
    }));
  }, [items, isViewOnly]);

  const handleMasterChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleItemRowChange = (id, field, value) => {
    setItems((prevItems) =>
      prevItems.map((item) => {
        if (item.id !== id) return item;

        if (field === "productId") {
          const materialMatch = dropdownMocks.rawMaterials.find(
            (rawMaterial) => rawMaterial.id === value
          );

          return {
            ...item,
            productId: value,
            uom: materialMatch ? materialMatch.defaultUom : item.uom || "KG",
            standardRate: materialMatch
              ? materialMatch.cost
              : item.standardRate || 0,
            description: materialMatch ? materialMatch.name : item.description,
          };
        }

        return {
          ...item,
          [field]: value,
        };
      })
    );
  };

  const addRowItem = () => {
    setItems((prev) => [...prev, createEmptyItem(prev.length + 1)]);
  };

  const removeRowItem = (id) => {
    if (items.length === 1) return;

    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);

      const databaseSubmissionPayload = {
        ...formData,
        batchQty: Number(formData.batchQty || 1),
        details: items.map(({ id, ...rest }, index) => ({
          ...rest,
          warehouseId: rest.warehouseId || "",
          qty: Number(rest.qty || 0),
          wastagePercent: Number(rest.wastagePercent || 0),
          wastageQty: Number(rest.wastageQty || 0),
          requiredQty: Number(rest.requiredQty || 0),
          standardRate: Number(rest.standardRate || 0),
          standardAmount: Number(rest.standardAmount || 0),
          sortOrder: Number(rest.sortOrder || index + 1),
          isActive: !!rest.isActive,
        })),
      };

      if (isEditMode) {
        await updateBom(initialData.id, databaseSubmissionPayload);
        alert("BOM Updated Successfully!");
      } else {
        await createBom(databaseSubmissionPayload);
        alert("BOM Saved Successfully!");
      }

      router.push("/bom");
    } catch (error) {
      console.log(error);
      alert(
        error?.response?.data?.message ||
        "Operation failed. Ensure all required products are selected."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const formatMoney = (value) => {
    return Number(value || 0).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const fieldLabelClass =
    "text-[10px] font-medium text-slate-400 uppercase tracking-wider";

  const inputClass =
    "w-full bg-transparent text-slate-800 text-xs font-medium focus:outline-none placeholder:text-slate-300 border-slate-200 pb-2 focus:border-blue-500 transition-colors";

  return (
    <div className="pb-8 px-8 max-w-7xl mx-auto space-y-6 bg-white min-h-screen">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* HEADER CONTROL BAR */}
        <div className="sticky top-0 bg-white flex items-center justify-between border-b border-slate-100 pt-8 pb-5 z-20">
          <div className="flex items-center gap-4">
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                {isViewOnly
                  ? "View Recipe"
                  : isEditMode
                    ? "Edit Bill of Materials"
                    : "New Bill of Materials"}
              </h1>

              <p className="text-xs text-slate-400 mt-0.5">
                Define production recipes, ingredients, wastage, and expected
                output batches.
              </p>
            </div>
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
                disabled={submitting}
                className="flex items-center gap-2 bg-accent-blue hover:bg-blue-700 text-white uppercase text-xs font-semibold py-2 px-4 rounded-lg shadow-sm transition-all cursor-pointer disabled:opacity-50"
              >
                <Save size={16} />

                {submitting
                  ? "Processing..."
                  : isEditMode
                    ? "Update BOM"
                    : "Save BOM"}
              </button>
            </div>
          )}
        </div>

        {/* BOM MASTER */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 p-5 bg-slate-50/50 rounded-xl border border-slate-100 flex flex-col justify-between space-y-4">
            <div className="flex items-center gap-2 text-slate-900 font-semibold text-xs tracking-wide uppercase">
              <Settings size={14} className="text-slate-400" />
              <span>Production Recipe Configuration</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-1">
                <label className={fieldLabelClass}>BOM Code</label>

                <input
                  type="text"
                  name="bomCode"
                  value={formData.bomCode}
                  onChange={handleMasterChange}
                  className="w-full bg-transparent text-slate-900 text-xs font-bold font-mono focus:outline-none"
                  readOnly={isViewOnly}
                  required
                />
              </div>

              <div className="space-y-1 md:col-span-2">
                <label className={fieldLabelClass}>
                  Target Product Finished Good
                </label>

                <select
                  name="productId"
                  value={formData.productId}
                  onChange={handleMasterChange}
                  disabled={isViewOnly}
                  className="w-full bg-transparent text-slate-800 text-xs font-medium focus:outline-none cursor-pointer disabled:opacity-60"
                  required
                >
                  <option value="">Select Finished Good</option>

                  {dropdownMocks.products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className={fieldLabelClass}>Version No.</label>

                <input
                  type="text"
                  name="versionNo"
                  value={formData.versionNo}
                  onChange={handleMasterChange}
                  readOnly={isViewOnly}
                  className={inputClass}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-2">
              <div className="space-y-1">
                <label className={fieldLabelClass}>Effective Date</label>

                <input
                  type="date"
                  name="effectiveDate"
                  value={formData.effectiveDate}
                  onChange={handleMasterChange}
                  readOnly={isViewOnly}
                  className={inputClass}
                  required
                />
              </div>

              <div className="space-y-1">
                <label className={fieldLabelClass}>Expiry Date</label>

                <input
                  type="date"
                  name="expiryDate"
                  value={formData.expiryDate}
                  onChange={handleMasterChange}
                  readOnly={isViewOnly}
                  className={inputClass}
                />
              </div>

              <div className="space-y-1 md:col-span-2">
                <label className={fieldLabelClass}>
                  Remarks / Instructions
                </label>

                <input
                  type="text"
                  name="remarks"
                  value={formData.remarks}
                  onChange={handleMasterChange}
                  readOnly={isViewOnly}
                  placeholder="e.g. Ensure temperature controls..."
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 p-5 bg-slate-900 border border-slate-950 text-white rounded-xl flex flex-col justify-between space-y-4">
            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500 border-b border-slate-800 pb-2 flex justify-between">
              <span>Recipe Output Summary</span>

              <select
                name="status"
                value={formData.status}
                onChange={handleMasterChange}
                disabled={isViewOnly}
                className="bg-transparent text-blue-400 font-bold focus:outline-none cursor-pointer"
              >
                <option value="ACTIVE" className="text-black">
                  ACTIVE
                </option>
                <option value="DRAFT" className="text-black">
                  DRAFT
                </option>
                <option value="ARCHIVED" className="text-black">
                  ARCHIVED
                </option>
              </select>
            </div>

            <div className="space-y-3 flex-1 flex flex-col justify-center">
              <div className="flex justify-between items-center text-xs text-slate-400">
                <span>Standard Batch Qty:</span>

                <input
                  type="number"
                  min="1"
                  step="0.001"
                  name="batchQty"
                  value={formData.batchQty}
                  onChange={handleMasterChange}
                  readOnly={isViewOnly}
                  className="w-20 bg-slate-800 text-white text-right rounded p-1 text-xs font-mono focus:outline-none"
                  required
                />
              </div>
            </div>

            <div className="flex justify-between items-baseline border-t border-slate-800 pt-3">
              <span className="text-xs font-semibold text-slate-300">
                Est. Material Cost
              </span>

              <span className="font-mono font-bold text-xl text-blue-400">
                ৳ {formatMoney(formData.estimatedCost)}
              </span>
            </div>
          </div>
        </div>

        {/* BOM ITEMS */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-900 font-semibold text-xs tracking-wide uppercase">
              <Beaker size={14} className="text-slate-400" />
              <span>Raw Materials & Ingredients</span>
            </div>

            {!isViewOnly && (
              <button
                type="button"
                onClick={addRowItem}
                className="flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 transition-colors"
              >
                <Plus size={14} /> Add New Row
              </button>
            )}
          </div>

          <div className="space-y-4">
            {items.map((item, idx) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-100 bg-white shadow-sm overflow-hidden"
              >
                <div className="flex items-center justify-between bg-slate-50/70 border-b border-slate-100 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="h-6 w-6 rounded-full bg-white border border-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-500">
                      {idx + 1}
                    </span>

                    <div>
                      <div className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                        Ingredient Line #{idx + 1}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Configure item type, quantity, wastage, cost and batch
                        details.
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2 text-xs text-slate-500">
                      <input
                        type="checkbox"
                        checked={!!item.isActive}
                        onChange={(e) =>
                          handleItemRowChange(
                            item.id,
                            "isActive",
                            e.target.checked
                          )
                        }
                        disabled={isViewOnly}
                        className="h-4 w-4 cursor-pointer disabled:opacity-50"
                      />
                      Active
                    </label>

                    {!isViewOnly && (
                      <button
                        type="button"
                        disabled={items.length === 1}
                        onClick={() => removeRowItem(item.id)}
                        className="text-slate-300 hover:text-red-500 disabled:opacity-0 transition-colors p-1 rounded"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>

                <div className="p-4 space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="space-y-1 md:col-span-2">
                      <label className={fieldLabelClass}>Item Type</label>

                      <select
                        value={item.itemType}
                        onChange={(e) =>
                          handleItemRowChange(
                            item.id,
                            "itemType",
                            e.target.value
                          )
                        }
                        disabled={isViewOnly}
                        className={inputClass}
                      >
                        {itemTypeOptions.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1 md:col-span-4">
                      <label className={fieldLabelClass}>
                        Raw Material / Component
                      </label>

                      <select
                        value={item.productId}
                        onChange={(e) =>
                          handleItemRowChange(
                            item.id,
                            "productId",
                            e.target.value
                          )
                        }
                        disabled={isViewOnly}
                        className={inputClass}
                        required
                      >
                        <option value="">Select inventory item...</option>

                        {dropdownMocks.rawMaterials.map((rawMaterial) => (
                          <option key={rawMaterial.id} value={rawMaterial.id}>
                            {rawMaterial.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1 md:col-span-3">
                      <label className={fieldLabelClass}>Warehouse</label>

                      <select
                        value={item.warehouseId}
                        onChange={(e) =>
                          handleItemRowChange(
                            item.id,
                            "warehouseId",
                            e.target.value
                          )
                        }
                        disabled={isViewOnly}
                        className={inputClass}
                      >
                        <option value="">Select warehouse</option>

                        {dropdownMocks.warehouses.map((warehouse) => (
                          <option key={warehouse.id} value={warehouse.id}>
                            {warehouse.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1 md:col-span-3">
                      <label className={fieldLabelClass}>Batch No</label>

                      <input
                        type="text"
                        value={item.batchNo}
                        onChange={(e) =>
                          handleItemRowChange(
                            item.id,
                            "batchNo",
                            e.target.value
                          )
                        }
                        readOnly={isViewOnly}
                        placeholder="Batch"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
                    <div className="space-y-1">
                      <label className={fieldLabelClass}>Qty</label>

                      <input
                        type="number"
                        min="0"
                        step="0.001"
                        value={item.qty}
                        onChange={(e) =>
                          handleItemRowChange(
                            item.id,
                            "qty",
                            Number(e.target.value || 0)
                          )
                        }
                        readOnly={isViewOnly}
                        className={`${inputClass} text-center font-mono`}
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className={fieldLabelClass}>Wastage %</label>

                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.wastagePercent}
                        onChange={(e) =>
                          handleItemRowChange(
                            item.id,
                            "wastagePercent",
                            Number(e.target.value || 0)
                          )
                        }
                        readOnly={isViewOnly}
                        className={`${inputClass} text-center font-mono`}
                      />
                    </div>

                    <div className="space-y-1">
                      <label className={fieldLabelClass}>Wastage Qty</label>

                      <div className="w-full text-center text-xs font-mono text-slate-600 bg-slate-50 rounded-lg py-2">
                        {Number(item.wastageQty || 0).toFixed(3)}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className={fieldLabelClass}>Required Qty</label>

                      <div className="w-full text-center text-xs font-mono text-slate-600 bg-slate-50 rounded-lg py-2">
                        {Number(item.requiredQty || 0).toFixed(3)}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className={fieldLabelClass}>UOM</label>

                      <select
                        value={item.uom}
                        onChange={(e) =>
                          handleItemRowChange(item.id, "uom", e.target.value)
                        }
                        disabled={isViewOnly}
                        className={`${inputClass} text-center font-bold`}
                      >
                        {uomOptions.map((uom) => (
                          <option key={uom} value={uom}>
                            {uom}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className={fieldLabelClass}>Sort Order</label>

                      <div className="w-full text-center text-xs font-mono text-slate-600 bg-slate-50 rounded-lg py-2">
                        {Number(item.sortOrder || idx + 1)}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="space-y-1 md:col-span-3">
                      <label className={fieldLabelClass}>Est. Unit Cost</label>

                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.standardRate}
                        onChange={(e) =>
                          handleItemRowChange(
                            item.id,
                            "standardRate",
                            Number(e.target.value || 0)
                          )
                        }
                        readOnly={isViewOnly}
                        className={`${inputClass} text-right font-mono`}
                        required
                      />
                    </div>

                    <div className="space-y-1 md:col-span-3">
                      <label className={fieldLabelClass}>Total Cost</label>

                      <div className="w-full bg-transparent text-slate-900 text-right rounded-lg px-3 py-2 text-xs font-mono font-semibold border-slate-200">
                        ৳ {formatMoney(item.standardAmount)}
                      </div>
                    </div>

                    <div className="space-y-1 md:col-span-3">
                      <label className={fieldLabelClass}>Description</label>

                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) =>
                          handleItemRowChange(
                            item.id,
                            "description",
                            e.target.value
                          )
                        }
                        readOnly={isViewOnly}
                        placeholder="Description"
                        className={inputClass}
                      />
                    </div>

                    <div className="space-y-1 md:col-span-3">
                      <label className={fieldLabelClass}>Line Remarks</label>

                      <input
                        type="text"
                        value={item.remarks}
                        onChange={(e) =>
                          handleItemRowChange(
                            item.id,
                            "remarks",
                            e.target.value
                          )
                        }
                        readOnly={isViewOnly}
                        placeholder="Remarks"
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </form>
    </div>
  );
}