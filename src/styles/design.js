// Shared design tokens. Import these instead of writing ad-hoc Tailwind classes,
// so forms, tables, buttons, and feedback look the same across the app.

export const ui = {
  page: "px-8 max-w-7xl mx-auto space-y-6 bg-white pb-10",
  pageHeader: "flex items-center justify-between border-b border-slate-100 pt-8 pb-5",
  pageTitle: "text-xl font-bold text-slate-900 tracking-tight",
  pageSubtitle: "text-xs text-slate-400 mt-0.5",

  card: "bg-white border border-slate-200 rounded-xl shadow-sm p-6",
  sectionTitle: "text-xs font-bold uppercase tracking-widest text-slate-400",

  label: "block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5",
  input:
    "w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-200 rounded-lg " +
    "placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 " +
    "disabled:bg-slate-50 disabled:text-slate-400",
  helpText: "text-[11px] text-slate-400 mt-1",
  errorText: "text-[11px] text-red-600 mt-1",

  btnPrimary:
    "inline-flex items-center gap-2 uppercase bg-accent-blue hover:bg-blue-700 text-white text-xs font-semibold " +
    "py-2 px-4 rounded-lg shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed",
  btnSecondary:
    "inline-flex items-center gap-2 uppercase bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 " +
    "text-xs font-semibold py-2 px-4 rounded-lg transition-all",
  btnDanger:
    "inline-flex items-center gap-2 uppercase bg-red-600 hover:bg-red-700 text-white text-xs font-semibold " +
    "py-2 px-4 rounded-lg shadow-sm transition-all",

  tableWrap: "overflow-x-auto rounded-xl border border-slate-200 bg-white",
  tableHead: "bg-slate-50 border-b border-slate-200",
  tableHeadCell: "px-4 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider",
  tableCell: "px-4 py-3 text-xs font-medium text-slate-600",
  tableRow: "group hover:bg-slate-50/60 transition-colors",
};

// Toast styles per tone
export const toastTone = {
  success: "bg-emerald-600 text-white",
  error: "bg-red-600 text-white",
  info: "bg-slate-900 text-white",
  warning: "bg-amber-500 text-white",
};
