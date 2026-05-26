"use client";

import React, { useState } from "react";
import { ArrowLeft, FileText, Save, Shield } from "lucide-react";
import { useRouter } from "next/navigation";
import { createRole, updateRole } from "../../services/roleApi";

export default function RoleForm({ initialData = null, isViewOnly = false }) {
  const router = useRouter();
  const isEditMode = !!initialData?.id;

  const [formData, setFormData] = useState({
    name: initialData?.name || "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleMasterChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      if (isEditMode) {
        await updateRole(initialData.id, formData);
      } else {
        await createRole(formData);
      }

      router.push("/role");
      router.refresh();
    } catch (submitError) {
      setError(submitError.message || "Failed to save role");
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
                {isViewOnly ? "View Role" : isEditMode ? "Edit Role" : "New Role"}
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">Role master setup and update.</p>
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
                <Save size={16} /> {isSubmitting ? "Saving..." : isEditMode ? "Update Entry" : "Save Ledger Entry"}
              </button>
            </div>
          )}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-xs p-3 rounded-lg">{error}</div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 p-5 bg-slate-50/50 rounded-xl border border-slate-100 flex flex-col space-y-4">
            <div className="flex items-center gap-2 text-slate-900 font-semibold text-xs tracking-wide uppercase">
              <FileText size={14} className="text-slate-400" />
              <span>Document Metadata</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">Role Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleMasterChange}
                  readOnly={isViewOnly}
                  placeholder="Enter role name"
                  required
                  className="w-full bg-transparent text-slate-800 text-xs placeholder:text-slate-300 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 p-5 bg-slate-900 border border-slate-950 text-white rounded-xl flex flex-col justify-between space-y-4">
            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500 border-b border-slate-800 pb-2">
              Role Summary Stream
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

            <div className="flex items-center gap-2 border-t border-slate-800 pt-3">
              <Shield size={14} className="text-blue-400" />
              <span className="text-xs text-slate-300">Permission grouping profile</span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

