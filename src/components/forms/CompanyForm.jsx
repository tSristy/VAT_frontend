"use client";

import React, { useState } from "react";
import { ArrowLeft, Building2, FileText, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { createCompany, updateCompany } from "../../services/companyApi";

export default function CompanyForm({ initialData = null, isViewOnly = false }) {
  const router = useRouter();
  const isEditMode = !!initialData?.id;

  // 1. Initialize master state from initialData or defaults
  const [formData, setFormData] = useState({
    name: initialData?.name || "",
    ownerName: initialData?.ownerName || "",
    businessType: initialData?.businessType || "",
    tinNo: initialData?.tinNo || "",
    binNo: initialData?.binNo || "",
    binNumber: initialData?.binNumber || "",
    economicCode: initialData?.economicCode || "",
    vatCircle: initialData?.vatCircle || "",
    registrationDate: initialData?.registrationDate || "",
    email: initialData?.email || "",
    phone: initialData?.phone || "",
    address: initialData?.address || "",
  });

  // 2. Submission state controls
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  // 3. Master field change handler
  const handleMasterChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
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
        await updateCompany(initialData.id, formData);
      } else {
        await createCompany(formData);
      }

      router.push("/company");
      router.refresh();
    } catch (submitError) {
      setError(submitError.message || "Failed to save company");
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
                {isViewOnly ? "View Company" : isEditMode ? "Edit Company" : "New Company"}
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">Company master setup and update.</p>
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
                <Save size={16} /> {isSubmitting ? "Saving..." : isEditMode ? "Update Entry" : "Save Company Entry"}
              </button>
            </div>
          )}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-xs p-3 rounded-lg">{error}</div>
        )}

        {/* COMPACT 8 + 4 SPLIT SYSTEM ROW */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* COLUMN 1: DOCUMENT HEADER (8/12 grid span) */}
          <div className="lg:col-span-8 p-5 bg-slate-50/50 rounded-xl border border-slate-100 flex flex-col justify-between space-y-4">
            <div className="flex items-center gap-2 text-slate-900 font-semibold text-xs tracking-wide uppercase">
              <FileText size={14} className="text-slate-400" />
              <span>Document Metadata</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <PlainInput
                name="name"
                label="Company Name"
                value={formData.name}
                onChange={handleMasterChange}
                placeholder="Enter company name"
                readOnly={isViewOnly}
                required
              />
              <PlainInput
                name="ownerName"
                label="Owner Name"
                value={formData.ownerName}
                onChange={handleMasterChange}
                placeholder="Enter owner name"
                readOnly={isViewOnly}
                required
              />
              <PlainInput
                name="businessType"
                label="Business Type"
                value={formData.businessType}
                onChange={handleMasterChange}
                placeholder="Enter business type"
                readOnly={isViewOnly}
                required
              />
              <PlainInput
                name="tinNo"
                label="TIN No"
                value={formData.tinNo}
                onChange={handleMasterChange}
                placeholder="Enter TIN number"
                readOnly={isViewOnly}
                required
              />
              <PlainInput
                name="binNo"
                label="BIN No"
                value={formData.binNo}
                onChange={handleMasterChange}
                placeholder="Enter BIN number"
                readOnly={isViewOnly}
              />
              <PlainInput
                name="binNumber"
                label="BIN Number"
                value={formData.binNumber}
                onChange={handleMasterChange}
                placeholder="Enter alternate BIN"
                readOnly={isViewOnly}
              />
              <PlainInput
                name="economicCode"
                label="Economic Code"
                value={formData.economicCode}
                onChange={handleMasterChange}
                placeholder="Enter economic code"
                readOnly={isViewOnly}
                required
              />
              <PlainInput
                name="vatCircle"
                label="VAT Circle"
                value={formData.vatCircle}
                onChange={handleMasterChange}
                placeholder="Enter VAT circle"
                readOnly={isViewOnly}
                required
              />
              <PlainInput
                type="date"
                name="registrationDate"
                label="Registration Date"
                value={formData.registrationDate}
                onChange={handleMasterChange}
                readOnly={isViewOnly}
                required
              />
            </div>
          </div>

          {/* COLUMN 2: RIGHT SUMMARY PANEL (4/12 grid span) */}
          <div className="lg:col-span-4 p-5 bg-slate-900 border border-slate-950 text-white rounded-xl flex flex-col justify-between space-y-4">
            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500 border-b border-slate-800 pb-2">
              Company Summary Stream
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
            <span>Company Contact Details</span>
          </div>

          <div className="p-5 bg-slate-50/50 rounded-xl border border-slate-100 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <PlainInput
                type="email"
                name="email"
                label="Email"
                value={formData.email}
                onChange={handleMasterChange}
                placeholder="Enter email address"
                readOnly={isViewOnly}
                required
              />
              <PlainInput
                name="phone"
                label="Phone"
                value={formData.phone}
                onChange={handleMasterChange}
                placeholder="Enter phone number"
                readOnly={isViewOnly}
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">Address</label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleMasterChange}
                readOnly={isViewOnly}
                required
                placeholder="Provide company full address..."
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
