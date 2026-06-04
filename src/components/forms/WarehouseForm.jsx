"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ArrowLeft, FileText, Save, Warehouse } from "lucide-react";
import { useRouter } from "next/navigation";
import { createWarehouse, updateWarehouse } from "../../services/warehouseApi";
import { fetchCompanies } from "../../services/companyApi";
import { fetchBranches } from "../../services/branchApi";

const warehouseTypes = [
  { value: "RAW_MATERIAL", label: "Raw Material" },
  { value: "FINISHED_GOODS", label: "Finished Goods" },
  { value: "TRADING", label: "Trading" },
  { value: "DAMAGE", label: "Damage" },
  { value: "TRANSIT", label: "Transit" },
];

export default function WarehouseForm({ initialData = null, isViewOnly = false }) {
  const router = useRouter();
  const isEditMode = !!initialData?.id;

  const [formData, setFormData] = useState({
    companyId: initialData?.companyId || "",
    branchId: initialData?.branchId || "",
    warehouseCode: initialData?.warehouseCode || "",
    warehouseName: initialData?.warehouseName || "",
    warehouseType: initialData?.warehouseType || "RAW_MATERIAL",
    address: initialData?.address || "",
    isActive:
      initialData?.isActive === undefined
        ? true
        : Boolean(initialData?.isActive),
  });

  const [companies, setCompanies] = useState([]);
  const [branches, setBranches] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const filteredBranches = useMemo(() => {
    if (!formData.companyId) {
      return branches;
    }

    return branches.filter((branch) => branch.companyId === formData.companyId);
  }, [branches, formData.companyId]);

  useEffect(() => {
    const loadLookups = async () => {
      try {
        const [companyRows, branchRows] = await Promise.all([
          fetchCompanies(),
          fetchBranches(),
        ]);

        setCompanies(companyRows || []);
        setBranches(branchRows || []);
      } catch (loadError) {
        setError(loadError.message || "Failed to load warehouse lookups");
      }
    };

    loadLookups();
  }, []);

  const handleMasterChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => {
      const nextValue = type === "checkbox" ? checked : value;

      if (name === "companyId") {
        return {
          ...prev,
          companyId: nextValue,
          branchId: "",
        };
      }

      return {
        ...prev,
        [name]: nextValue,
      };
    });
  };

  const completedFieldCount = Object.values(formData).filter(
    (value) => String(value || "").trim() !== ""
  ).length;
  const totalFieldCount = Object.keys(formData).length;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      if (isEditMode) {
        await updateWarehouse(initialData.id, formData);
      } else {
        await createWarehouse(formData);
      }

      router.push("/warehouse");
      router.refresh();
    } catch (submitError) {
      setError(submitError.message || "Failed to save warehouse");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="pb-8 px-8 max-w-7xl mx-auto space-y-6 bg-white min-h-screen">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="sticky top-0 bg-white flex items-center justify-between border-b border-slate-100 pt-8 pb-5 z-20">
          <div className="flex items-center gap-4">
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                {isViewOnly ? "View Warehouse" : isEditMode ? "Edit Warehouse" : "New Warehouse"}
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                Warehouse master setup for inventory, production, and transfer.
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
                disabled={isSubmitting}
                className="flex items-center gap-2 bg-accent-blue hover:bg-blue-700 text-white uppercase text-xs font-semibold py-2 px-4 rounded-lg shadow-sm transition-all cursor-pointer disabled:opacity-70"
              >
                <Save size={16} /> {isSubmitting ? "Saving..." : isEditMode ? "Update Warehouse" : "Save Warehouse"}
              </button>
            </div>
          )}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-xs p-3 rounded-lg">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 p-5 bg-slate-50/50 rounded-xl border border-slate-100 flex flex-col space-y-4">
            <div className="flex items-center gap-2 text-slate-900 font-semibold text-xs tracking-wide uppercase">
              <FileText size={14} className="text-slate-400" />
              <span>Warehouse Metadata</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <PlainSelect
                name="companyId"
                label="Company Ledger"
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
                label="Branch Ledger"
                value={formData.branchId}
                onChange={handleMasterChange}
                disabled={isViewOnly || !formData.companyId}
                required
                options={filteredBranches.map((branch) => ({
                  value: branch.id,
                  label: branch.name,
                }))}
                placeholder={formData.companyId ? "Select Branch" : "Select Company First"}
              />

              <PlainInput
                name="warehouseCode"
                label="Warehouse Code"
                value={formData.warehouseCode}
                onChange={handleMasterChange}
                placeholder="Enter warehouse code"
                readOnly={isViewOnly}
              />

              <PlainInput
                name="warehouseName"
                label="Warehouse Name"
                value={formData.warehouseName}
                onChange={handleMasterChange}
                placeholder="Enter warehouse name"
                readOnly={isViewOnly}
                required
              />

              <PlainSelect
                name="warehouseType"
                label="Warehouse Type"
                value={formData.warehouseType}
                onChange={handleMasterChange}
                disabled={isViewOnly}
                required
                options={warehouseTypes}
                placeholder="Select Warehouse Type"
              />

              <PlainSelect
                name="isActive"
                label="Status"
                value={String(formData.isActive)}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    isActive: e.target.value === "true",
                  }))
                }
                disabled={isViewOnly}
                options={[
                  { value: "true", label: "Active" },
                  { value: "false", label: "Inactive" },
                ]}
                placeholder="Select Status"
              />
            </div>
          </div>

          {/* <div className="lg:col-span-4 p-5 bg-slate-900 border border-slate-950 text-white rounded-xl flex flex-col justify-between space-y-4">
            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500 border-b border-slate-800 pb-2">
              Warehouse Summary Stream
            </div>

            <div className="space-y-3 flex-1 flex flex-col justify-center">
              <div className="flex justify-between text-xs text-slate-400">
                <span>Profile Type:</span>
                <span className="font-mono font-medium">{isEditMode ? "Existing" : "New"}</span>
              </div>

              <div className="flex justify-between text-xs text-slate-400">
                <span>Current Mode:</span>
                <span className="font-mono font-medium">{isViewOnly ? "View" : isEditMode ? "Edit" : "Create"}</span>
              </div>

              <div className="flex justify-between text-xs text-slate-400">
                <span>Warehouse Type:</span>
                <span className="font-mono font-medium">{formData.warehouseType || "N/A"}</span>
              </div>

              <div className="flex justify-between text-xs text-slate-400">
                <span>Status:</span>
                <span className="font-mono font-medium">{formData.isActive ? "Active" : "Inactive"}</span>
              </div>
            </div>

            <div className="flex justify-between items-baseline border-t border-slate-800 pt-3">
              <span className="text-xs font-semibold text-slate-300">Field Completion</span>
              <span className="font-mono font-bold text-xl text-blue-400">
                {completedFieldCount}/{totalFieldCount}
              </span>
            </div>
          </div> */}
        </div>

        <div className="space-y-4 pt-2">
          <div className="flex items-center gap-2 text-slate-900 font-semibold text-xs tracking-wide uppercase">
            <Warehouse size={14} className="text-slate-400" />
            <span>Warehouse Address Details</span>
          </div>

          <div className="p-5 bg-slate-50/50 rounded-xl border border-slate-100 space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">
                Address
              </label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleMasterChange}
                readOnly={isViewOnly}
                placeholder="Provide warehouse full address..."
                className="w-full bg-transparent text-slate-800 text-xs placeholder:text-slate-300 focus:outline-none"
                rows={4}
              />
            </div>
          </div>
        </div>
      </form>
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
      <label className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">
        {label}
      </label>
      <input
        type={type}
        name={name}
        value={value || ""}
        onChange={onChange}
        required={required}
        readOnly={readOnly}
        placeholder={placeholder}
        className="w-full bg-transparent text-slate-800 text-xs placeholder:text-slate-300 focus:outline-none"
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
      <label className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">
        {label}
      </label>
      <select
        name={name}
        value={value || ""}
        onChange={onChange}
        required={required}
        disabled={disabled}
        className="w-full bg-transparent text-slate-800 text-xs font-medium focus:outline-none cursor-pointer disabled:opacity-60"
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