"use client";

import React, { useEffect, useState } from "react";
import { ArrowLeft, Building2, FileText, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { createBranch, updateBranch } from "../../services/branchApi";
import { fetchCompanies } from "../../services/companyApi";

export default function BranchForm({ initialData = null, isViewOnly = false }) {
  const router = useRouter();
  const isEditMode = !!initialData?.id;

  // 1. Initialize master state from initialData or defaults
  const [formData, setFormData] = useState({
    companyId: initialData?.companyId || "",
    name: initialData?.name || "",
    address: initialData?.address || "",
  });

  // 2. Submission state controls
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [companies, setCompanies] = useState([]);

  // 3. Master field change handler
  const handleMasterChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  useEffect(() => {
    const loadCompanies = async () => {
      try {
        const data = await fetchCompanies();
        setCompanies(data);
      } catch (loadError) {
        setError(loadError.message || "Failed to load companies");
      }
    };

    loadCompanies();
  }, []);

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
        await updateBranch(initialData.id, formData);
      } else {
        await createBranch(formData);
      }

      router.push("/branch");
      router.refresh();
    } catch (submitError) {
      setError(submitError.message || "Failed to save branch");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="pb-8 px-8 max-w-7xl mx-auto space-y-6 bg-white min-h-screen">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* HEADER CONTROL BAR WITH ACTION BUTTON */}
        <div className="sticky top-0 bg-white flex items-center justify-between border-b border-slate-100 pt-8 pb-5 z-20">
          <div className="flex items-center gap-4">
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                {isViewOnly ? "View Branch" : isEditMode ? "Edit Branch" : "New Branch"}
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">Branch master setup and update.</p>
            </div>
          </div>

          {/* Action Trigger in Header */}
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
                <Save size={16} /> {isSubmitting ? "Saving..." : isEditMode ? "Update Branch Entry" : "Save Branch Entry"}
              </button>
            </div>
          )}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-xs p-3 rounded-lg">{error}</div>
        )}

        {/* COMPACT 8 + 4 SPLIT SYSTEM ROW */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* COLUMN 1: DOCUMENT HEADER (8/12 grid span) */}
          <div className="lg:col-span-8 p-5 bg-slate-50/50 rounded-xl border border-slate-100 flex flex-col space-y-4">
            <div className="flex items-center gap-2 text-slate-900 font-semibold text-xs tracking-wide uppercase">
              <FileText size={14} className="text-slate-400" />
              <span>Document Metadata</span>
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

              <PlainInput
                name="name"
                label="Branch Name"
                value={formData.name}
                onChange={handleMasterChange}
                placeholder="Enter branch name"
                readOnly={isViewOnly}
                required
              />
            </div>
          </div>

          {/* COLUMN 2: RIGHT SUMMARY PANEL (4/12 grid span) */}
          <div className="lg:col-span-4 p-5 bg-slate-900 border border-slate-950 text-white rounded-xl flex flex-col justify-between space-y-4">
            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500 border-b border-slate-800 pb-2">
              Branch Summary Stream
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
            </div>

            <div className="flex justify-between items-baseline border-t border-slate-800 pt-3">
              <span className="text-xs font-semibold text-slate-300">Field Completion</span>
              <span className="font-mono font-bold text-xl text-blue-400">
                {completedFieldCount}/{totalFieldCount}
              </span>
            </div>
          </div>
        </div>

        {/* SECTION 3: CONTACT & ADDRESS */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center gap-2 text-slate-900 font-semibold text-xs tracking-wide uppercase">
            <Building2 size={14} className="text-slate-400" />
            <span>Branch Address Details</span>
          </div>

          <div className="p-5 bg-slate-50/50 rounded-xl border border-slate-100 space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">Address</label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleMasterChange}
                readOnly={isViewOnly}
                placeholder="Provide branch full address..."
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
      <label className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">{label}</label>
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
      <label className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">{label}</label>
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
