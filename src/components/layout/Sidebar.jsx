"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, ShieldCheck, LogOut, Layers, HelpCircle, ArrowLeft, Package, Factory, Truck, Warehouse, } from "lucide-react";
import { logoutAction } from "../../app/actions";

export default function Sidebar() {
  const pathname = usePathname();

  const primaryNavigation = [
    { name: "Dashboard Hub", path: "/dashboard", icon: <LayoutGrid size={16} /> },
    { name: "Credit Note", path: "/credit-note", icon: <LayoutGrid size={16} /> },
    { name: "Purchase", path: "/purchase", icon: <LayoutGrid size={16} /> },
    { name: "Sales", path: "/sales", icon: <LayoutGrid size={16} /> },

    { name: "Products", path: "/products", icon: <Package size={16} /> },
    { name: "BOM", path: "/bom", icon: <Layers size={16} /> },
    { name: "Production", path: "/production", icon: <Factory size={16} /> },
    { name: "Transfer", path: "/transfer", icon: <Truck size={16} /> },
    { name: "Company", path: "/company", icon: <LayoutGrid size={16} /> },
    { name: "Branch", path: "/branch", icon: <LayoutGrid size={16} /> },
    { name: "Warehouse", path: "/warehouse", icon: <Warehouse size={16} /> },
    { name: "Customer", path: "/customer", icon: <LayoutGrid size={16} /> },
    { name: "Supplier", path: "/supplier", icon: <LayoutGrid size={16} /> },
    { name: "Role", path: "/role", icon: <LayoutGrid size={16} /> },
    { name: "User", path: "/user", icon: <LayoutGrid size={16} /> },
   ];

  return (
    <aside className="w-64 border-r border-slate-200 bg-slate-50 flex flex-col shrink-0 z-20">
      {/* Branding Hub */}
      <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="text-accent-blue" size={24} />
            <span className="font-bold text-text-primary">VAT Engin</span>
          </div>
        </div>

      {/* Route Links Stack */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        <div className="text-[10px] font-bold text-slate-400 uppercase px-3 mb-2.5 tracking-widest">Management</div>
        {primaryNavigation.map((item) => {
          const isActive = pathname === item.path;
          return (
            <Link
              key={item.path}
              href={item.path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                isActive 
                  ? "bg-blue-50 text-blue-600 border border-blue-100/50" 
                  : "text-slate-600 hover:bg-slate-100 border border-transparent"
              }`}
            >
              {item.icon}
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* System Operational Outlets */}
      <div className="p-4 border-t border-slate-200 bg-white space-y-1">
        <button 
          onClick={async () => {
            await logoutAction();
            document.cookie = "session_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
            localStorage.clear();
            sessionStorage.clear();
            window.location.href = '/';
          }}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-bold text-red-500 hover:bg-red-50 transition-all uppercase tracking-wide"
        >
          <LogOut size={15} /> Exit System
        </button>
      </div>
    </aside>
  );
}