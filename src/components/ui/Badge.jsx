import React from "react";

export function Badge({ children, variant = "neutral" }) {
  const styles = {
    success: "text-emerald-600 bg-emerald-50 border-emerald-100",
    warning: "text-amber-600 bg-amber-50 border-amber-100",
    error: "text-red-600 bg-red-50 border-red-100",
    blue: "text-blue-600 bg-blue-50 border-blue-100",
    neutral: "text-slate-500 bg-slate-50 border-slate-100",
  };

  return (
    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider border ${styles[variant]}`}>
      {children}
    </span>
  );
}