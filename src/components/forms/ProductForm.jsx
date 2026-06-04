"use client";

import React, { useEffect, useState } from "react";
import {
  Save,
  FileText,
  ArrowLeft,
  Package,
  Boxes,
  BadgeDollarSign,
  Settings2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { createProduct, updateProduct } from "../../services/productApi";

export default function ProductForm({ initialData = null, isViewOnly = false }) {
  const router = useRouter();
  const isEditMode = !!initialData;

  const [submitting, setSubmitting] = useState(false);

  const defaultFormData = {
    companyId: "00000000-0000-0000-0000-000000000000",

    productCode: "",
    sku: "",
    barcode: "",
    name: "",
    shortName: "",
    description: "",
    productType: "FINISHED_GOOD",

    categoryId: "",
    subCategoryId: "",
    brandId: "",

    uom: "",
    purchaseUom: "",
    salesUom: "",
    conversionFactor: 1,

    hscode: "",
    binNo: "",
    shelfNo: "",
    rackNo: "",
    originCountry: "",

    purchaseRate: 0,
    salesRate: 0,
    standardCost: 0,
    averageCost: 0,

    vatRate: 15,
    sdRate: 0,
    isVatApplicable: true,
    isVatExempt: false,
    isSupplementaryDutyApplicable: false,

    isInventoryItem: true,
    isBatchTracking: false,
    isSerialTracking: false,
    batchPrefix: "",
    serialPrefix: "",

    minimumStockQty: 0,
    maximumStockQty: 0,
    reorderQty: 0,
    reorderLevel: 0,
    leadTimeDays: 0,
    shelfLifeDays: 0,

    weight: 0,
    length: 0,
    width: 0,
    height: 0,

    imageUrl: "",
    isActive: true,
    remarks: "",
  };

  const [formData, setFormData] = useState(defaultFormData);

  useEffect(() => {
    if (initialData) {
      setFormData({
        ...defaultFormData,
        ...initialData,
        companyId:
          initialData?.companyId || "00000000-0000-0000-0000-000000000000",
      });
    }
  }, [initialData]);

  const uomOptions = ["PCS", "KG", "LTR", "MTR", "BOX", "DOZEN", "TON"];

  const productTypeOptions = [
    "RAW_MATERIAL",
    "FINISHED_GOOD",
    "SEMI_FINISHED",
    "TRADING",
    "SERVICE",
    "CONSUMABLE",
    "ASSET",
  ];

  const numericFields = [
    "conversionFactor",
    "purchaseRate",
    "salesRate",
    "standardCost",
    "averageCost",
    "vatRate",
    "sdRate",
    "minimumStockQty",
    "maximumStockQty",
    "reorderQty",
    "reorderLevel",
    "leadTimeDays",
    "shelfLifeDays",
    "weight",
    "length",
    "width",
    "height",
  ];

  const handleMasterChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => {
      const nextValue = type === "checkbox" ? checked : value;

      const updatedData = {
        ...prev,
        [name]: nextValue,
      };

      if (name === "isVatExempt" && checked) {
        updatedData.vatRate = 0;
        updatedData.isVatApplicable = false;
      }

      if (name === "isVatApplicable" && checked) {
        updatedData.isVatExempt = false;
      }

      if (name === "isBatchTracking" && !checked) {
        updatedData.batchPrefix = "";
      }

      if (name === "isSerialTracking" && !checked) {
        updatedData.serialPrefix = "";
      }

      return updatedData;
    });
  };

  const buildPayload = () => {
    const payload = { ...formData };

    numericFields.forEach((field) => {
      payload[field] = Number(payload[field] || 0);
    });

    if (payload.isVatExempt) {
      payload.vatRate = 0;
      payload.isVatApplicable = false;
    }

    return payload;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);

      const databaseSubmissionPayload = buildPayload();

      if (isEditMode) {
        await updateProduct(initialData.id, databaseSubmissionPayload);
        alert("Product Updated Successfully!");
      } else {
        await createProduct(databaseSubmissionPayload);
        alert("Product Saved Successfully!");
      }

      router.push("/products");
    } catch (error) {
      console.log(error);
      alert(error?.response?.data?.message || "Operation failed");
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

  const renderTextInput = ({
    label,
    name,
    placeholder,
    type = "text",
    required = false,
    className = "",
  }) => (
    <div className={`space-y-1 ${className}`}>
      <label className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">
        {label}
      </label>

      <input
        type={type}
        name={name}
        value={formData[name] ?? ""}
        onChange={handleMasterChange}
        readOnly={isViewOnly}
        placeholder={placeholder}
        required={required}
        step={type === "number" ? "0.01" : undefined}
        min={type === "number" ? "0" : undefined}
        className="w-full bg-transparent text-slate-800 text-xs font-medium focus:outline-none placeholder:text-slate-300 border-slate-200 pb-2 focus:border-blue-500 transition-colors"
      />
    </div>
  );

  const renderDarkNumberInput = ({
    label,
    name,
    step = "0.01",
    min = "0",
    disabled = false,
  }) => (
    <div className="flex justify-between items-center text-xs text-slate-400">
      <span>{label}:</span>

      <input
        type="number"
        name={name}
        min={min}
        step={step}
        value={formData[name] ?? 0}
        onChange={handleMasterChange}
        readOnly={isViewOnly || disabled}
        className="w-24 bg-slate-800 text-white text-right rounded p-1.5 text-xs font-mono focus:outline-none read-only:opacity-60"
      />
    </div>
  );

  const renderDarkTextInput = ({ label, name, placeholder }) => (
    <div className="flex justify-between items-center text-xs text-slate-400">
      <span>{label}:</span>

      <input
        type="text"
        name={name}
        value={formData[name] || ""}
        onChange={handleMasterChange}
        readOnly={isViewOnly}
        placeholder={placeholder}
        className="w-24 bg-slate-800 text-white text-right rounded p-1.5 text-xs font-mono focus:outline-none placeholder:text-slate-500 read-only:opacity-60"
      />
    </div>
  );

  const renderToggleInput = ({ label, name }) => (
    <div className="flex justify-between items-center text-xs text-slate-400">
      <span>{label}</span>

      <label className="relative inline-flex items-center cursor-pointer">
        <input
          type="checkbox"
          name={name}
          checked={!!formData[name]}
          onChange={handleMasterChange}
          disabled={isViewOnly}
          className="sr-only peer"
        />

        <div className="w-9 h-5 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-500 disabled:opacity-50"></div>
      </label>
    </div>
  );

  return (
    <div className="pb-8 px-8 max-w-7xl mx-auto space-y-6 bg-white min-h-screen">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* HEADER */}
        <div className="sticky top-0 bg-white flex items-center justify-between border-b border-slate-100 pt-8 pb-5 z-20">
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              {isViewOnly
                ? "View Product"
                : isEditMode
                ? "Edit Product"
                : "New Product"}
            </h1>

            <p className="text-xs text-slate-400 mt-0.5">
              {isViewOnly
                ? "Audit compliance immutable product master view."
                : "Register and configure inventory items, services, VAT, tracking, and costing."}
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
                disabled={submitting}
                className="flex items-center gap-2 bg-accent-blue hover:bg-blue-700 text-white uppercase text-xs font-semibold py-2 px-4 rounded-lg shadow-sm transition-all cursor-pointer disabled:opacity-60"
              >
                <Save size={16} />

                {submitting
                  ? "Saving..."
                  : isEditMode
                  ? "Update Product"
                  : "Save Product"}
              </button>
            </div>
          )}
        </div>

        {/* MAIN GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT SIDE */}
          <div className="lg:col-span-8 space-y-6">
            {/* CORE ITEM DETAILS */}
            <div className="p-5 bg-slate-50/50 rounded-xl border border-slate-100 space-y-5">
              <div className="flex items-center gap-2 text-slate-900 font-semibold text-xs tracking-wide uppercase">
                <Package size={14} className="text-slate-400" />
                <span>Core Item Details</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
                {renderTextInput({
                  label: "Product Code",
                  name: "productCode",
                  placeholder: "PRD-0001",
                  required: true,
                })}

                {renderTextInput({
                  label: "SKU",
                  name: "sku",
                  placeholder: "Unique SKU",
                  required: true,
                })}

                {renderTextInput({
                  label: "Barcode",
                  name: "barcode",
                  placeholder: "Barcode",
                  className: "md:col-span-2",
                })}

                {renderTextInput({
                  label: "Product Name",
                  name: "name",
                  placeholder: "Product name",
                  required: true,
                  className: "md:col-span-2",
                })}

                {renderTextInput({
                  label: "Short Name",
                  name: "shortName",
                  placeholder: "Short name",
                })}

                <div className="space-y-1">
                  <label className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">
                    Product Type
                  </label>

                  <select
                    name="productType"
                    value={formData.productType}
                    onChange={handleMasterChange}
                    disabled={isViewOnly}
                    className="w-full bg-transparent text-slate-800 text-xs font-medium focus:outline-none cursor-pointer disabled:opacity-60 border-slate-200 pb-2"
                    required
                  >
                    {productTypeOptions.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1 md:col-span-4">
                  <label className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">
                    Description
                  </label>

                  <textarea
                    name="description"
                    value={formData.description || ""}
                    onChange={handleMasterChange}
                    readOnly={isViewOnly}
                    placeholder="Product description..."
                    rows={2}
                    className="w-full bg-transparent text-slate-800 text-xs focus:outline-none placeholder:text-slate-300 border-slate-200 pb-2 focus:border-blue-500 transition-colors resize-none"
                  />
                </div>
              </div>
            </div>

            {/* UOM CATEGORY STORAGE */}
            <div className="p-5 bg-slate-50/50 rounded-xl border border-slate-100 space-y-5">
              <div className="flex items-center gap-2 text-slate-900 font-semibold text-xs tracking-wide uppercase">
                <Boxes size={14} className="text-slate-400" />
                <span>UOM, Category & Storage</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
                {renderTextInput({
                  label: "Category ID",
                  name: "categoryId",
                  placeholder: "UUID",
                })}

                {renderTextInput({
                  label: "Sub Category ID",
                  name: "subCategoryId",
                  placeholder: "UUID",
                })}

                {renderTextInput({
                  label: "Brand ID",
                  name: "brandId",
                  placeholder: "UUID",
                })}

                <div className="space-y-1">
                  <label className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">
                    Base UOM
                  </label>

                  <select
                    name="uom"
                    value={formData.uom}
                    onChange={handleMasterChange}
                    disabled={isViewOnly}
                    className="w-full bg-transparent text-slate-800 text-xs font-medium focus:outline-none cursor-pointer disabled:opacity-60 border-slate-200 pb-2"
                    required
                  >
                    <option value="">Select UOM</option>

                    {uomOptions.map((uom) => (
                      <option key={uom} value={uom}>
                        {uom}
                      </option>
                    ))}
                  </select>
                </div>

                {renderTextInput({
                  label: "Purchase UOM",
                  name: "purchaseUom",
                  placeholder: "KG",
                })}

                {renderTextInput({
                  label: "Sales UOM",
                  name: "salesUom",
                  placeholder: "PCS",
                })}

                {renderTextInput({
                  label: "Conversion Factor",
                  name: "conversionFactor",
                  type: "number",
                })}

                {renderTextInput({
                  label: "HS Code",
                  name: "hscode",
                  placeholder: "8544.11.00",
                })}

                {renderTextInput({
                  label: "BIN No",
                  name: "binNo",
                  placeholder: "BIN no",
                })}

                {renderTextInput({
                  label: "Shelf No",
                  name: "shelfNo",
                  placeholder: "Shelf no",
                })}

                {renderTextInput({
                  label: "Rack No",
                  name: "rackNo",
                  placeholder: "Rack no",
                })}

                {renderTextInput({
                  label: "Origin Country",
                  name: "originCountry",
                  placeholder: "Bangladesh",
                })}
              </div>
            </div>

            {/* STOCK REORDER PHYSICAL */}
            <div className="p-5 bg-slate-50/50 rounded-xl border border-slate-100 space-y-5">
              <div className="flex items-center gap-2 text-slate-900 font-semibold text-xs tracking-wide uppercase">
                <Settings2 size={14} className="text-slate-400" />
                <span>Stock, Reorder & Physical Info</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
                {renderTextInput({
                  label: "Minimum Stock",
                  name: "minimumStockQty",
                  type: "number",
                })}

                {renderTextInput({
                  label: "Maximum Stock",
                  name: "maximumStockQty",
                  type: "number",
                })}

                {renderTextInput({
                  label: "Reorder Qty",
                  name: "reorderQty",
                  type: "number",
                })}

                {renderTextInput({
                  label: "Reorder Level",
                  name: "reorderLevel",
                  type: "number",
                })}

                {renderTextInput({
                  label: "Lead Time Days",
                  name: "leadTimeDays",
                  type: "number",
                })}

                {renderTextInput({
                  label: "Shelf Life Days",
                  name: "shelfLifeDays",
                  type: "number",
                })}

                {renderTextInput({
                  label: "Weight",
                  name: "weight",
                  type: "number",
                })}

                {renderTextInput({
                  label: "Length",
                  name: "length",
                  type: "number",
                })}

                {renderTextInput({
                  label: "Width",
                  name: "width",
                  type: "number",
                })}

                {renderTextInput({
                  label: "Height",
                  name: "height",
                  type: "number",
                })}

                {renderTextInput({
                  label: "Image URL",
                  name: "imageUrl",
                  placeholder: "https://...",
                  className: "md:col-span-2",
                })}

                <div className="space-y-1 md:col-span-4">
                  <label className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">
                    Remarks
                  </label>

                  <textarea
                    name="remarks"
                    value={formData.remarks || ""}
                    onChange={handleMasterChange}
                    readOnly={isViewOnly}
                    placeholder="Internal remarks..."
                    rows={2}
                    className="w-full bg-transparent text-slate-800 text-xs focus:outline-none placeholder:text-slate-300 border-slate-200 pb-2 focus:border-blue-500 transition-colors resize-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT SIDE */}
          <div className="lg:col-span-4 space-y-6">
            {/* PRICING & COSTING */}
            <div className="p-5 bg-slate-900 border border-slate-950 text-white rounded-xl flex flex-col justify-between space-y-4">
              <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500 border-b border-slate-800 pb-2 flex items-center gap-2">
                <BadgeDollarSign size={14} />
                Pricing & Costing
              </div>

              <div className="space-y-4 flex-1">
                {renderDarkNumberInput({
                  label: "Purchase Rate",
                  name: "purchaseRate",
                })}

                {renderDarkNumberInput({
                  label: "Sales Rate",
                  name: "salesRate",
                })}

                {renderDarkNumberInput({
                  label: "Standard Cost",
                  name: "standardCost",
                })}

                {renderDarkNumberInput({
                  label: "Average Cost",
                  name: "averageCost",
                })}
              </div>

              <div className="space-y-2 border-t border-slate-800 pt-3">
                <div className="flex justify-between items-baseline">
                  <span className="text-xs font-semibold text-slate-300">
                    Gross Margin
                  </span>

                  <span className="font-mono font-bold text-lg text-blue-400">
                    ৳{" "}
                    {formatMoney(
                      Number(formData.salesRate || 0) -
                        Number(formData.standardCost || 0)
                    )}
                  </span>
                </div>

                <div className="flex justify-between items-baseline">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wide">
                    Purchase to Sales Gap
                  </span>

                  <span className="font-mono font-semibold text-xs text-amber-400">
                    ৳{" "}
                    {formatMoney(
                      Number(formData.salesRate || 0) -
                        Number(formData.purchaseRate || 0)
                    )}
                  </span>
                </div>
              </div>
            </div>

            {/* VAT & DUTY CONFIGURATION */}
            <div className="p-5 bg-slate-900 border border-slate-950 text-white rounded-xl flex flex-col justify-between space-y-4">
              <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500 border-b border-slate-800 pb-2 flex items-center gap-2">
                <FileText size={14} />
                VAT & Duty Configuration
              </div>

              <div className="space-y-4 flex-1">
                {renderDarkNumberInput({
                  label: "VAT Rate",
                  name: "vatRate",
                  disabled: formData.isVatExempt,
                })}

                {renderDarkNumberInput({
                  label: "SD Rate",
                  name: "sdRate",
                })}

                <div className="flex justify-between items-center text-xs text-slate-400">
                  <span>VAT Amount on Sales:</span>

                  <span className="w-24 bg-slate-800 text-blue-400 text-right rounded p-1.5 text-xs font-mono">
                    ৳{" "}
                    {formatMoney(
                      Number(formData.salesRate || 0) *
                        (Number(formData.vatRate || 0) / 100)
                    )}
                  </span>
                </div>

                <div className="flex justify-between items-center text-xs text-slate-400">
                  <span>SD Amount on Sales:</span>

                  <span className="w-24 bg-slate-800 text-amber-400 text-right rounded p-1.5 text-xs font-mono">
                    ৳{" "}
                    {formatMoney(
                      Number(formData.salesRate || 0) *
                        (Number(formData.sdRate || 0) / 100)
                    )}
                  </span>
                </div>
              </div>

              <div className="space-y-3 border-t border-slate-800 pt-3">
                {renderToggleInput({
                  label: "VAT Applicable",
                  name: "isVatApplicable",
                })}

                {renderToggleInput({
                  label: "VAT Exempt",
                  name: "isVatExempt",
                })}

                {renderToggleInput({
                  label: "Supplementary Duty Applicable",
                  name: "isSupplementaryDutyApplicable",
                })}
              </div>

              {formData.isVatExempt && (
                <p className="text-[10px] text-amber-500/90 leading-tight">
                  * VAT exempt item will send VAT rate as 0% and VAT applicable
                  as false.
                </p>
              )}
            </div>

            {/* INVENTORY TRACKING */}
            <div className="p-5 bg-slate-900 border border-slate-950 text-white rounded-xl flex flex-col justify-between space-y-4">
              <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500 border-b border-slate-800 pb-2">
                Inventory Tracking
              </div>

              <div className="space-y-3 flex-1">
                {renderToggleInput({
                  label: "Inventory Item",
                  name: "isInventoryItem",
                })}

                {renderToggleInput({
                  label: "Batch Tracking",
                  name: "isBatchTracking",
                })}

                {renderToggleInput({
                  label: "Serial Tracking",
                  name: "isSerialTracking",
                })}

                {renderToggleInput({
                  label: "Active Product",
                  name: "isActive",
                })}
              </div>

              {(formData.isBatchTracking || formData.isSerialTracking) && (
                <div className="space-y-3 border-t border-slate-800 pt-3">
                  {formData.isBatchTracking &&
                    renderDarkTextInput({
                      label: "Batch Prefix",
                      name: "batchPrefix",
                      placeholder: "BATCH",
                    })}

                  {formData.isSerialTracking &&
                    renderDarkTextInput({
                      label: "Serial Prefix",
                      name: "serialPrefix",
                      placeholder: "SER",
                    })}
                </div>
              )}
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}