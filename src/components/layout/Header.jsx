"use client";

import React from "react";
import { Activity, Bell, ChevronDown, ChevronRight } from "lucide-react";
import Breadcrumbs from "./Breadcrumbs";

export default function Header() {
  return (
    <header className="border-b border-slate-200 bg-white px-8 flex items-center justify-between shrink-0 z-10">
      {/* Node Deployment Cluster Indicator Flag */}
      <Breadcrumbs />

      {/* Identity Control Grouping & Status utilities */}
      <div className="flex items-center gap-4 p-1">
        <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl relative transition-all">
          <Bell size={16} />
          <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-blue-600 rounded-full" />
        </button>
        
        <div className="h-6 w-[1px] bg-slate-200" />
        
        <div className="flex items-center gap-2.5 cursor-pointer group">
          <div className="hidden sm:block text-right">
            <p className="text-xs font-semibold text-slate-750 leading-none">Admin</p>
            <p className="text-[9px] text-slate-400 tracking-wider mt-0.5">Root Console</p>
          </div>
          <ChevronDown size={14} className="text-slate-400 group-hover:text-slate-600 transition-colors" />
        </div>
      </div>
    </header>
  );
}