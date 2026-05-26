"use client";

import React, { useState, useEffect } from "react";
import {
  Plus,
  Trash2,
  Save,
  Factory,
  DollarSign,
  ArrowLeft,
  Layers,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { createProduction, updateProduction } from "../../services/productionApi";

export default function ProductionForm({
  initialData = null,
  isViewOnly = false,
}) {
  const router = useRouter();
  const isEditMode = !!initialData;

  const [submitting, setSubmitting] = useState(false);

  const createEmptyItem = () => ({
    id: crypto.randomUUID(),
    productId: "",
    warehouseId: "",
    lineType: "RAW_MATERIAL",
    description: "",
    batchNo: "",
    serialNo: "",
    expiryDate: "",
    uom: "KG",
    qty: 1,
    rate: 0,
    amount: 0,
    wastagePercent: 0,
    remarks: "",
  });

  const [formData, setFormData] = useState({
    productionNo:
      initialData?.productionNo || `PRD-${Date.now().toString().slice(-6)}`,
    productionType: initialData?.productionType || "PRODUCTION",
    productionDate:
      initialData?.productionDate || new Date().toISOString().split("T")[0],

    companyId:
      initialData?.companyId || "00000000-0000-0000-0000-000000000000",
    branchId: initialData?.branchId || "",
    fromWarehouseId: initialData?.fromWarehouseId || "",
    toWarehouseId: initialData?.toWarehouseId || "",

    bomId: initialData?.bomId || "",
    batchNo: initialData?.batchNo || "",
    referenceNo: initialData?.referenceNo || "",

    totalOutputQty: initialData?.totalOutputQty || 1,

    machineCost: initialData?.machineCost || 0,
    status: initialData?.status || "DRAFT",
    remarks: initialData?.remarks || "",
  });

  const [costData, setCostData] = useState({
    rawMaterialCost: initialData?.costs?.rawMaterialCost || 0,
    labourCost: initialData?.costs?.labourCost || 0,
    overheadCost: initialData?.costs?.overheadCost || 0,
    totalCost: initialData?.costs?.totalCost || 0,
    costPerUnit: initialData?.costs?.costPerUnit || 0,
  });

  const [items, setItems] = useState(
    initialData?.details?.length
      ? initialData.details.map((item) => ({
          id: item.id || crypto.randomUUID(),
          productId: item.productId || "",
          warehouseId: item.warehouseId || "",
          lineType: item.lineType || "RAW_MATERIAL",
          description: item.description || "",
          batchNo: item.batchNo || "",
          serialNo: item.serialNo || "",
          expiryDate: item.expiryDate || "",
          uom: item.uom || "KG",
          qty: Number(item.qty || 1),
          rate: Number(item.rate || 0),
          amount: Number(item.amount || 0),
          wastagePercent: Number(item.wastagePercent || 0),
          remarks: item.remarks || "",
        }))
      : [createEmptyItem()]
  );

  const dropdownMocks = {
    branches: [
      {
        id: "11111111-1111-1111-1111-111111111111",
        name: "Dhaka Core Hub",
      },
    ],
    warehouses: [
      {
        id: "22222222-2222-2222-2222-222222222222",
        name: "Main Factory Store",
      },
      {
        id: "33333333-3333-3333-3333-333333333333",
        name: "Assembly Line Buffer",
      },
    ],
    products: [
      {
        id: "44444444-4444-4444-4444-444444444444",
        name: "Raw Copper Scrap",
        defaultRate: 120,
        uom: "KG",
      },
      {
        id: "55555555-5555-5555-5555-555555555555",
        name: "Finished Copper Wire",
        defaultRate: 250,
        uom: "KG",
      },
    ],
  };

  const productionTypeOptions = ["PRODUCTION", "REPACK", "SUB_CONTRACT"];
  const statusOptions = ["DRAFT", "APPROVED", "COMPLETED", "CANCELLED"];
  const uomOptions = ["PCS", "KG", "LTR", "MTR", "BOX", "DOZEN", "TON"];

  useEffect(() => {
    if (initialData) {
      setFormData((prev) => ({
        ...prev,
        ...initialData,
        companyId:
          initialData?.companyId || "00000000-0000-0000-0000-000000000000",
        bomId: initialData?.bomId || "",
      }));

      if (initialData.costs) {
        setCostData((prev) => ({
          ...prev,
          ...initialData.costs,
        }));
      }

      if (initialData.details?.length) {
        setItems(
          initialData.details.map((item) => ({
            id: item.id || crypto.randomUUID(),
            productId: item.productId || "",
            warehouseId: item.warehouseId || "",
            lineType: item.lineType || "RAW_MATERIAL",
            description: item.description || "",
            batchNo: item.batchNo || "",
            serialNo: item.serialNo || "",
            expiryDate: item.expiryDate || "",
            uom: item.uom || "KG",
            qty: Number(item.qty || 1),
            rate: Number(item.rate || 0),
            amount: Number(item.amount || 0),
            wastagePercent: Number(item.wastagePercent || 0),
            remarks: item.remarks || "",
          }))
        );
      }
    }
  }, [initialData]);

  useEffect(() => {
    if (isViewOnly) return;

    const computedItems = items.map((item) => {
      const qty = Number(item.qty || 0);
      const rate = Number(item.rate || 0);
      const amount = qty * rate;

      return {
        ...item,
        amount: Number(amount.toFixed(2)),
      };
    });

    const rawMaterialCost = computedItems
      .filter((item) => item.lineType === "RAW_MATERIAL")
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    const finishedQty = computedItems
      .filter((item) => item.lineType === "FINISHED_GOOD")
      .reduce((sum, item) => sum + Number(item.qty || 0), 0);

    const totalOutputQty =
      finishedQty > 0 ? finishedQty : Number(formData.totalOutputQty || 0);

    const totalCost =
      Number(rawMaterialCost || 0) +
      Number(costData.labourCost || 0) +
      Number(formData.machineCost || 0) +
      Number(costData.overheadCost || 0);

    const costPerUnit = totalOutputQty > 0 ? totalCost / totalOutputQty : 0;

    if (JSON.stringify(computedItems) !== JSON.stringify(items)) {
      setItems(computedItems);
    }

    setCostData((prev) => ({
      ...prev,
      rawMaterialCost: Number(rawMaterialCost.toFixed(2)),
      totalCost: Number(totalCost.toFixed(2)),
      costPerUnit: Number(costPerUnit.toFixed(4)),
    }));

    if (finishedQty > 0 && Number(formData.totalOutputQty) !== finishedQty) {
      setFormData((prev) => ({
        ...prev,
        totalOutputQty: Number(finishedQty.toFixed(3)),
      }));
    }
  }, [
    items,
    costData.labourCost,
    costData.overheadCost,
    formData.machineCost,
    formData.totalOutputQty,
    isViewOnly,
  ]);

  const handleMasterChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCostChange = (e) => {
    const { name, value } = e.target;

    setCostData((prev) => ({
      ...prev,
      [name]: Number(value || 0),
    }));
  };

  const handleItemRowChange = (id, field, value) => {
    setItems((prevItems) =>
      prevItems.map((item) => {
        if (item.id !== id) return item;

        if (field === "productId") {
          const product = dropdownMocks.products.find((p) => p.id === value);

          return {
            ...item,
            productId: value,
            rate: product?.defaultRate || item.rate || 0,
            uom: product?.uom || item.uom || "KG",
            description: product?.name || item.description,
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
    setItems((prev) => [...prev, createEmptyItem()]);
  };

  const removeRowItem = (id) => {
    if (items.length === 1) return;

    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const formatMoney = (value) => {
    return Number(value || 0).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);

      const databaseSubmissionPayload = {
        ...formData,

        bomId: formData.bomId || "",
        machineCost: Number(formData.machineCost || 0),
        labourCost: Number(costData.labourCost || 0),
        overheadCost: Number(costData.overheadCost || 0),
        totalMaterialCost: Number(costData.rawMaterialCost || 0),
        totalProductionCost: Number(costData.totalCost || 0),
        totalOutputQty: Number(formData.totalOutputQty || 0),
        unitCost: Number(costData.costPerUnit || 0),

        costs: {
          rawMaterialCost: Number(costData.rawMaterialCost || 0),
          labourCost: Number(costData.labourCost || 0),
          overheadCost: Number(costData.overheadCost || 0),
          totalCost: Number(costData.totalCost || 0),
          costPerUnit: Number(costData.costPerUnit || 0),
        },

        details: items.map(({ id, ...rest }) => ({
          ...rest,
          warehouseId:
            rest.lineType === "RAW_MATERIAL"
              ? formData.fromWarehouseId
              : formData.toWarehouseId,
          description: rest.description || "",
          batchNo: rest.batchNo || "",
          serialNo: rest.serialNo || "",
          expiryDate: rest.expiryDate || "",
          remarks: rest.remarks || "",
          qty: Number(rest.qty || 0),
          rate: Number(rest.rate || 0),
          amount: Number(rest.amount || 0),
          wastagePercent: Number(rest.wastagePercent || 0),
        })),
      };

      if (isEditMode) {
        await updateProduction(initialData.id, databaseSubmissionPayload);
        alert("Production Updated Successfully!");
      } else {
        await createProduction(databaseSubmissionPayload);
        alert("Production Run Saved!");
      }

      router.push("/production");
    } catch (error) {
      console.log(error);
      alert(
        error?.response?.data?.message ||
          "Operation failed. Make sure all required fields are selected."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const fieldLabelClass =
    "text-[10px] font-medium text-slate-400 uppercase tracking-wider";

  const inputClass =
    "w-full bg-transparent text-slate-800 text-xs font-medium focus:outline-none placeholder:text-slate-300 border-slate-200 pb-2 focus:border-blue-500 transition-colors";

  return (
    <div className="pb-8 px-8 max-w-7xl mx-auto space-y-6 bg-white min-h-screen">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* HEADER */}
        <div className="sticky top-0 bg-white flex items-center justify-between border-b border-slate-100 pt-8 pb-5 z-20">
          <div className="flex items-center gap-4">
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                {isViewOnly
                  ? "View Production"
                  : isEditMode
                  ? "Edit Production"
                  : "New Production"}
              </h1>

              <p className="text-xs text-slate-400 mt-0.5">
                Record finished goods output, raw material usage, and overhead
                costs.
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
                  ? "Update Production"
                  : "Save Production"}
              </button>
            </div>
          )}
        </div>

        {/* SECTION 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* LEFT CARD */}
          <div className="lg:col-span-8 p-5 bg-slate-50/50 rounded-xl border border-slate-100 flex flex-col space-y-4">
            <div className="flex items-center gap-2 text-slate-900 font-semibold text-xs tracking-wide uppercase">
              <Factory size={14} className="text-slate-400" />
              <span>Manufacturing Details</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-1">
                <label className={fieldLabelClass}>Production No.</label>

                <input
                  type="text"
                  name="productionNo"
                  value={formData.productionNo}
                  onChange={handleMasterChange}
                  readOnly={isViewOnly}
                  required
                  className="w-full bg-transparent text-slate-900 text-xs font-bold font-mono focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className={fieldLabelClass}>Production Type</label>

                <select
                  name="productionType"
                  value={formData.productionType}
                  onChange={handleMasterChange}
                  disabled={isViewOnly}
                  className={inputClass}
                  required
                >
                  {productionTypeOptions.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className={fieldLabelClass}>Production Date</label>

                <input
                  type="date"
                  name="productionDate"
                  value={formData.productionDate}
                  onChange={handleMasterChange}
                  readOnly={isViewOnly}
                  required
                  className={inputClass}
                />
              </div>

              <div className="space-y-1">
                <label className={fieldLabelClass}>Status</label>

                <select
                  name="status"
                  value={formData.status}
                  onChange={handleMasterChange}
                  disabled={isViewOnly}
                  className={inputClass}
                  required
                >
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-2">
              <div className="space-y-1">
                <label className={fieldLabelClass}>Branch Node</label>

                <select
                  name="branchId"
                  value={formData.branchId}
                  onChange={handleMasterChange}
                  disabled={isViewOnly}
                  className={inputClass}
                  required
                >
                  <option value="">Select Branch</option>

                  {dropdownMocks.branches.map((branch) => (
                    <option key={branch.id} value={branch.id}>
                      {branch.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className={fieldLabelClass}>Source Warehouse</label>

                <select
                  name="fromWarehouseId"
                  value={formData.fromWarehouseId}
                  onChange={handleMasterChange}
                  disabled={isViewOnly}
                  className={inputClass}
                  required
                >
                  <option value="">Select Source</option>

                  {dropdownMocks.warehouses.map((warehouse) => (
                    <option key={warehouse.id} value={warehouse.id}>
                      {warehouse.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className={fieldLabelClass}>Target Warehouse</label>

                <select
                  name="toWarehouseId"
                  value={formData.toWarehouseId}
                  onChange={handleMasterChange}
                  disabled={isViewOnly}
                  className={inputClass}
                  required
                >
                  <option value="">Select Target</option>

                  {dropdownMocks.warehouses.map((warehouse) => (
                    <option key={warehouse.id} value={warehouse.id}>
                      {warehouse.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className={fieldLabelClass}>Output Qty</label>

                <input
                  type="number"
                  name="totalOutputQty"
                  min="0"
                  step="0.001"
                  value={formData.totalOutputQty}
                  onChange={handleMasterChange}
                  readOnly={isViewOnly}
                  required
                  className={`${inputClass} text-center`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div className="space-y-1">
                <label className={fieldLabelClass}>BOM ID</label>

                <input
                  type="text"
                  name="bomId"
                  value={formData.bomId}
                  onChange={handleMasterChange}
                  readOnly={isViewOnly}
                  placeholder="Optional BOM UUID"
                  className={`${inputClass} font-mono`}
                />
              </div>

              <div className="space-y-1">
                <label className={fieldLabelClass}>Batch No.</label>

                <input
                  type="text"
                  name="batchNo"
                  value={formData.batchNo}
                  onChange={handleMasterChange}
                  readOnly={isViewOnly}
                  placeholder="Batch number"
                  className={`${inputClass} font-mono`}
                />
              </div>

              <div className="space-y-1">
                <label className={fieldLabelClass}>Reference No.</label>

                <input
                  type="text"
                  name="referenceNo"
                  value={formData.referenceNo}
                  onChange={handleMasterChange}
                  readOnly={isViewOnly}
                  placeholder="Reference no"
                  className={`${inputClass} font-mono`}
                />
              </div>
            </div>

            <div className="pt-2">
              <label className={fieldLabelClass}>Manufacturing Remarks</label>

              <textarea
                name="remarks"
                value={formData.remarks}
                onChange={handleMasterChange}
                readOnly={isViewOnly}
                rows={2}
                className="w-full bg-white text-slate-800 text-xs border border-slate-200 rounded p-2 focus:outline-none mt-1 resize-none placeholder:text-slate-300"
              />
            </div>
          </div>

          {/* RIGHT COST CARD */}
          <div className="lg:col-span-4 p-5 bg-slate-900 border border-slate-950 text-white rounded-xl flex flex-col justify-between space-y-4">
            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500 border-b border-slate-800 pb-2 flex items-center gap-2">
              <DollarSign size={14} />
              Cost Breakdown
            </div>

            <div className="space-y-4 flex-1">
              <div className="flex justify-between items-center text-xs text-slate-400">
                <span>Raw Materials Cost:</span>

                <span className="w-24 bg-slate-800 text-blue-400 text-right rounded p-1.5 text-xs font-mono">
                  ৳ {formatMoney(costData.rawMaterialCost)}
                </span>
              </div>

              <div className="flex justify-between items-center text-xs text-slate-400">
                <span>Labour Cost:</span>

                <input
                  type="number"
                  name="labourCost"
                  min="0"
                  step="0.01"
                  value={costData.labourCost}
                  onChange={handleCostChange}
                  readOnly={isViewOnly}
                  className="w-24 bg-slate-800 text-white text-right rounded p-1.5 text-xs font-mono focus:outline-none"
                />
              </div>

              <div className="flex justify-between items-center text-xs text-slate-400">
                <span>Machine Cost:</span>

                <input
                  type="number"
                  name="machineCost"
                  min="0"
                  step="0.01"
                  value={formData.machineCost}
                  onChange={handleMasterChange}
                  readOnly={isViewOnly}
                  className="w-24 bg-slate-800 text-white text-right rounded p-1.5 text-xs font-mono focus:outline-none"
                />
              </div>

              <div className="flex justify-between items-center text-xs text-slate-400">
                <span>Overhead Cost:</span>

                <input
                  type="number"
                  name="overheadCost"
                  min="0"
                  step="0.01"
                  value={costData.overheadCost}
                  onChange={handleCostChange}
                  readOnly={isViewOnly}
                  className="w-24 bg-slate-800 text-white text-right rounded p-1.5 text-xs font-mono focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-2 border-t border-slate-800 pt-3">
              <div className="flex justify-between items-baseline">
                <span className="text-xs font-semibold text-slate-300">
                  Total Cost
                </span>

                <span className="font-mono font-bold text-lg text-blue-400">
                  ৳ {formatMoney(costData.totalCost)}
                </span>
              </div>

              <div className="flex justify-between items-baseline">
                <span className="text-[10px] text-slate-400 uppercase tracking-wide">
                  Cost Per Unit
                </span>

                <span className="font-mono font-semibold text-xs text-amber-400">
                  ৳ {formatMoney(costData.costPerUnit)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 2: LINE ITEMS */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-900 font-semibold text-xs tracking-wide uppercase">
              <Layers size={14} className="text-slate-400" />
              <span>Consumed / Produced Items</span>
            </div>

            {!isViewOnly && (
              <button
                type="button"
                onClick={addRowItem}
                className="flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
              >
                <Plus size={14} /> Add New Row
              </button>
            )}
          </div>

          <div className="space-y-4">
            {items.map((item, index) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-100 bg-white shadow-sm overflow-hidden"
              >
                <div className="flex items-center justify-between bg-slate-50/70 border-b border-slate-100 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="h-6 w-6 rounded-full bg-white border border-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-500">
                      {index + 1}
                    </span>

                    <div>
                      <div className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                        Production Line #{index + 1}
                      </div>

                      <div className="text-[10px] text-slate-400">
                        Configure raw material consumption, finished output,
                        cost, batch and serial details.
                      </div>
                    </div>
                  </div>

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

                <div className="p-4 space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="space-y-1 md:col-span-3">
                      <label className={fieldLabelClass}>Line Type</label>

                      <select
                        value={item.lineType}
                        onChange={(e) =>
                          handleItemRowChange(
                            item.id,
                            "lineType",
                            e.target.value
                          )
                        }
                        disabled={isViewOnly}
                        className={inputClass}
                      >
                        <option value="RAW_MATERIAL">
                          Raw Material Consume
                        </option>
                        <option value="FINISHED_GOOD">
                          Finished Good Output
                        </option>
                        <option value="BY_PRODUCT">By Product</option>
                        <option value="WASTAGE">Wastage</option>
                      </select>
                    </div>

                    <div className="space-y-1 md:col-span-4">
                      <label className={fieldLabelClass}>Product / Item</label>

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
                        <option value="">Select Item...</option>

                        {dropdownMocks.products.map((product) => (
                          <option key={product.id} value={product.id}>
                            {product.name}
                          </option>
                        ))}
                      </select>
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

                    <div className="space-y-1 md:col-span-2">
                      <label className={fieldLabelClass}>UOM</label>

                      <select
                        value={item.uom}
                        onChange={(e) =>
                          handleItemRowChange(item.id, "uom", e.target.value)
                        }
                        disabled={isViewOnly}
                        className={inputClass}
                      >
                        {uomOptions.map((uom) => (
                          <option key={uom} value={uom}>
                            {uom}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
                    <div className="space-y-1">
                      <label className={fieldLabelClass}>Qty</label>

                      <input
                        type="number"
                        min="0.001"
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
                      <label className={fieldLabelClass}>Rate</label>

                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.rate}
                        onChange={(e) =>
                          handleItemRowChange(
                            item.id,
                            "rate",
                            Number(e.target.value || 0)
                          )
                        }
                        readOnly={isViewOnly}
                        className={`${inputClass} text-right font-mono`}
                      />
                    </div>

                    <div className="space-y-1">
                      <label className={fieldLabelClass}>Amount</label>

                      <div className="w-full bg-transparent text-slate-900 text-right rounded-lg px-3 py-2 text-xs font-mono font-semibold border-slate-200">
                        ৳ {formatMoney(item.amount)}
                      </div>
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
                        className={`${inputClass} font-mono`}
                      />
                    </div>

                    <div className="space-y-1">
                      <label className={fieldLabelClass}>Serial No</label>

                      <input
                        type="text"
                        value={item.serialNo}
                        onChange={(e) =>
                          handleItemRowChange(
                            item.id,
                            "serialNo",
                            e.target.value
                          )
                        }
                        readOnly={isViewOnly}
                        placeholder="Serial"
                        className={`${inputClass} font-mono`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="space-y-1 md:col-span-3">
                      <label className={fieldLabelClass}>Expiry Date</label>

                      <input
                        type="date"
                        value={item.expiryDate}
                        onChange={(e) =>
                          handleItemRowChange(
                            item.id,
                            "expiryDate",
                            e.target.value
                          )
                        }
                        readOnly={isViewOnly}
                        className={inputClass}
                      />
                    </div>

                    <div className="space-y-1 md:col-span-9">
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