"use client";

import React, { useEffect, useState } from "react";
import { ArrowLeft, FileText, Save, User } from "lucide-react";
import { useRouter } from "next/navigation";
import { fetchBranches } from "../../services/branchApi";
import { fetchRoles } from "../../services/roleApi";
import { createUser, updateUser } from "../../services/userApi";

export default function UserForm({ initialData = null, isViewOnly = false }) {
  const router = useRouter();
  const isEditMode = !!initialData?.id;

  // 1. Initialize master state from initialData or defaults
  const [formData, setFormData] = useState({
    name: initialData?.name || "",
    email: initialData?.email || "",
    password: "",
    roleId: initialData?.roleId || "",
    branchId: initialData?.branchId || "",
  });

  // 2. Submission state controls
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [branches, setBranches] = useState([]);
  const [roles, setRoles] = useState([]);

  // 3. Master field change handler
  const handleMasterChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  useEffect(() => {
    const loadReferences = async () => {
      try {
        const [branchRows, roleRows] = await Promise.all([
          fetchBranches(),
          fetchRoles(),
        ]);
        setBranches(branchRows);
        setRoles(roleRows);
      } catch (loadError) {
        setError(loadError.message || "Failed to load references");
      }
    };

    loadReferences();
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
      const payload = { ...formData };
      if (isEditMode && !payload.password) {
        delete payload.password;
      }

      if (isEditMode) {
        await updateUser(initialData.id, payload);
      } else {
        await createUser(payload);
      }

      router.push("/user");
      router.refresh();
    } catch (submitError) {
      setError(submitError.message || "Failed to save user");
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
                {isViewOnly ? "View User" : isEditMode ? "Edit User" : "New User"}
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">User master setup and update.</p>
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
                <Save size={16} /> {isSubmitting ? "Saving..." : isEditMode ? "Update User Entry" : "Save User Entry"}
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
              <PlainInput
                name="name"
                label="User Name"
                value={formData.name}
                onChange={handleMasterChange}
                placeholder="Enter user name"
                readOnly={isViewOnly}
                required
              />
              <PlainInput
                type="email"
                name="email"
                label="Email Address"
                value={formData.email}
                onChange={handleMasterChange}
                placeholder="Enter user email"
                readOnly={isViewOnly}
                required
              />
              <PlainInput
                type="password"
                name="password"
                label={isEditMode ? "Password (Optional)" : "Password"}
                value={formData.password}
                onChange={handleMasterChange}
                placeholder={isEditMode ? "Leave blank to keep unchanged" : "Enter password"}
                readOnly={isViewOnly}
                required={!isEditMode}
              />
              <PlainSelect
                name="roleId"
                label="Role Ledger"
                value={formData.roleId}
                onChange={handleMasterChange}
                disabled={isViewOnly}
                required
                options={roles.map((role) => ({
                  value: role.id,
                  label: role.name,
                }))}
                placeholder="Select Role"
              />
              <PlainSelect
                name="branchId"
                label="Branch Node"
                value={formData.branchId}
                onChange={handleMasterChange}
                disabled={isViewOnly}
                required
                options={branches.map((branch) => ({
                  value: branch.id,
                  label: branch.name,
                }))}
                placeholder="Select Branch"
              />
            </div>
          </div>

          {/* COLUMN 2: RIGHT SUMMARY PANEL (4/12 grid span) */}
          <div className="lg:col-span-4 p-5 bg-slate-900 border border-slate-950 text-white rounded-xl flex flex-col justify-between space-y-4">
            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500 border-b border-slate-800 pb-2">
              User Summary Stream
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

        {/* SECTION 3: CONTEXT INFO */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center gap-2 text-slate-900 font-semibold text-xs tracking-wide uppercase">
            <User size={14} className="text-slate-400" />
            <span>Identity Context</span>
          </div>

          <div className="p-5 bg-slate-50/50 rounded-xl border border-slate-100 space-y-3">
            <p className="text-xs text-slate-500">
              Keep <span className="font-semibold">Role ID</span> and <span className="font-semibold">Branch</span> mapped correctly for access control and reporting.
            </p>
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
